/**
 * Create and install Brainbuilder's iOS App Store provisioning profile using
 * the App Store Connect API. The private key stays outside the repository.
 */
import { createSign } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const bundleId = process.env.BRAINBUILDER_BUNDLE_ID ?? "com.brainbuilder.app";
const profileName = process.env.BRAINBUILDER_PROFILE_NAME ?? "Brainbuilder AppStore (local)";
const certificateId = process.env.BRAINBUILDER_CERTIFICATE_ID ?? "838GNZU4X7";
const keyId = required("APP_STORE_CONNECT_API_KEY_ID");
const issuerId = required("APP_STORE_CONNECT_API_ISSUER_ID");
const keyPath = required("APP_STORE_CONNECT_API_PRIVATE_KEY_PATH").replace(/^~/, homedir());

function required(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`missing env ${name}`);
    process.exit(1);
  }
  return value;
}

const base64url = (value) => Buffer.from(value).toString("base64url");

function token() {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "ES256", kid: keyId, typ: "JWT" }));
  const payload = base64url(JSON.stringify({ iss: issuerId, iat: now, exp: now + 900, aud: "appstoreconnect-v1" }));
  const input = `${header}.${payload}`;
  const signature = createSign("SHA256")
    .update(input)
    .sign({ key: readFileSync(keyPath, "utf8"), dsaEncoding: "ieee-p1363" });
  return `${input}.${base64url(signature)}`;
}

async function api(method, path, body) {
  const response = await fetch(`https://api.appstoreconnect.apple.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json"
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`${method} ${path} -> ${response.status}\n${text.slice(0, 600)}`);
  }
  return text ? JSON.parse(text) : {};
}

async function findBundleId() {
  const response = await api("GET", `/v1/bundleIds?filter[identifier]=${encodeURIComponent(bundleId)}&limit=200`);
  return (response.data ?? []).find((item) => item.attributes.identifier === bundleId);
}

async function ensureBundleId() {
  const existing = await findBundleId();
  if (existing) return existing;

  const created = await api("POST", "/v1/bundleIds", {
    data: {
      type: "bundleIds",
      attributes: { identifier: bundleId, name: "Brainbuilder", platform: "IOS" }
    }
  });
  return created.data;
}

async function createProfile(bundle) {
  const profiles = await api("GET", `/v1/profiles?limit=200`);
  const existing = (profiles.data ?? []).filter((profile) => profile.attributes.name === profileName);
  for (const profile of existing) {
    await api("DELETE", `/v1/profiles/${profile.id}`);
  }

  const created = await api("POST", "/v1/profiles", {
    data: {
      type: "profiles",
      attributes: { name: profileName, profileType: "IOS_APP_STORE" },
      relationships: {
        bundleId: { data: { type: "bundleIds", id: bundle.id } },
        certificates: { data: [{ type: "certificates", id: certificateId }] }
      }
    }
  });
  return created.data;
}

const bundle = await ensureBundleId();
const profile = await createProfile(bundle);
const attributes = profile.attributes;
const destination = join(homedir(), "Library", "MobileDevice", "Provisioning Profiles");
mkdirSync(destination, { recursive: true });
writeFileSync(join(destination, `${attributes.uuid}.mobileprovision`), Buffer.from(attributes.profileContent, "base64"));
console.log(`${attributes.name} (${attributes.profileState}) installed for ${bundleId}; expires ${attributes.expirationDate.slice(0, 10)}`);
