Brainbuilder coding exercises share one contract across web and mobile. The server owns grading: callers send only a problem ID, language, source and run mode. Public samples and private tests come from the canonical curriculum catalog. The public API image contains no grading catalog. Trusted tests are supplied through an API-only read-only Kubernetes Secret; reference solutions are stripped from that Secret and never returned by this API.

Run locally from the repository root:

```sh
docker build --platform linux/amd64 -f backend/runner/Dockerfile -t brainbuilder-runner:local .
cd backend
BRAINBUILDER_RUNNER=docker go run ./cmd/server
```

The web dev server proxies `/api/code` to port 8080. For a phone, set `EXPO_PUBLIC_API_URL` to an HTTPS origin or your Mac's reachable address. The production clients use the same API contract:

```text
GET  /api/code/health
POST /api/code/run
{"problemId":"pair-indices","language":"javascript","code":"function twoSum(values,target) { const seen=new Map(); for(let j=0;j<values.length;j++) { const needed=target-values[j]; if(seen.has(needed)) return [seen.get(needed),j]; if(!seen.has(values[j])) seen.set(values[j],j); } return []; }","mode":"submit"}
```

`sample` runs visible tests; `submit` runs all trusted tests. Responses include overall status, counts, ordered case results, visible stdout and elapsed milliseconds. Private cases reveal only ID, generic label, pass/fail and a generic error when necessary. Public and private cases execute in **different disposable containers/jobs**, so public output cannot reveal private inputs by inspecting the container's environment or filesystem. Expected answers never enter a worker.

The API accepts at most 32 KiB of code and 40 KiB of JSON, allows two submissions at a time and 30 runs per remote IP per minute, and caps each request at 35 seconds, or 55 for the three languages that are compiled. The rate limiter intentionally ignores untrusted forwarded headers. The provided deployment uses one API replica; use a shared queue/rate store before increasing replicas. Each worker has a 22 second batch budget, a 3 second case timeout, bounded output, a 32 task watchdog, process/CPU/file-descriptor/file-size limits and fresh child processes per case. Workers run as dedicated UID 61187 with a read-only root filesystem, dropped capabilities, no privilege escalation, no service token, limited scratch storage, 192 MiB memory and half a CPU. Local Docker also restricts PIDs to 32.

## Java, C++ and Go

These are compiled once in each container, then run as a fresh process per case like the other two. Compiling gets 12 seconds and may write files up to 12 MiB. It shares the 22 second batch budget, and nothing else changes: the same memory, process, network and filesystem limits hold. `/tmp` still can't run anything, so C++ and Go programs are handed over as sealed in-memory files.

`backend/runner/languages` holds what never changes between runs: a caller for each language that turns the arguments into its own types and the answer back into JSON. The image compiles it once with `prepare.sh`, using the same compilers the answers will meet. Learners write only the function (Java's sits in `class Solution`). Common Java and C++ libraries are there without asking. Go's imports are filled in, and only the packages listed in `prepare.sh` can be used.

When code doesn't compile, every result fails, the compiler's first complaint comes back as the response's `error`, and the private container isn't started.

Check the callers, the messages and the limits without Docker, on Linux as root:

```sh
sh backend/runner/languages/prepare.sh backend/runner/languages /tmp/kit
python3 backend/runner/check_languages.py /tmp/kit
```

Every worked answer has passed that way inside 192 MiB, half a CPU and 32 processes. The image itself hasn't been built or released with these languages yet, so run `verify.py` against it first.

## In production

Production runs short-lived Kubernetes Jobs in `brainbuilder-execution`, with deadline 30 seconds, no retries and automatic expiry. Request cancellation deletes the Job; Job deadlines and TTL cleanup still apply if the API exits. Quotas bound namespace capacity. Restricted Pod Security admission and the dedicated namespace's one deny-all NetworkPolicy protect jobs. A second NetworkPolicy makes runner readiness fail because policies are additive. Verify Calico/network enforcement with a live job before exposing the endpoint; a policy object alone does not prove enforcement.

The default uses hardened containers and **shares the node kernel**. Set `runtimeClass` to an already installed gVisor/Kata runtime for a stronger kernel boundary; Brainbuilder does not alter cluster nodes or install container runtimes. The public deployment needs no registry credentials or image-pull Secrets. The trusted catalog Secret is mounted only by the API and never enters a worker. The API's own service account has only Job create/get/delete, Pod get/list/log-read, and network-policy reads in the execution namespace; it cannot read worker secrets or modify isolation policies.

Validate real execution and safety:

```sh
python3 backend/runner/verify.py
python3 backend/runner/verify.py --catalog packages/learning-model/src/coding-catalog.json
cd backend && go test ./... && go vet ./... && go build ./...
helm lint deploy/chart
```

Publish the three locally built images to public GHCR packages and verify anonymous pull access. Use immutable registry digests. The API image contains only the compiled Go binary; the worker image contains only the I/O adapter, the language callers and public compilers and runtimes; the web image contains the production static bundle and nginx configuration. No credentials belong in images or rendered bundles.

Prepare a reviewable Paprika deployment without changing the cluster:

```sh
python3 scripts/deploy-paprika.py \
  --api-image ghcr.io/castlemilk/brainbuilder-api@sha256:ACTUAL_DIGEST \
  --runner-image ghcr.io/castlemilk/brainbuilder-runner@sha256:ACTUAL_DIGEST \
  --web-image ghcr.io/castlemilk/brainbuilder-web@sha256:ACTUAL_DIGEST
```

The script renders into `/tmp/brainbuilder-deployment` by default. Adding `--apply` verifies the explicitly expected VKE context before every mutation, bootstraps only the dedicated isolation/RBAC resources and API-only trusted catalog Secret, and creates Paprika Application/Stage/Release and an immutable manifest snapshot. API/web/services/HTTPRoute are applied by Paprika. Isolation is bootstrapped separately because the installed Paprika manager does not have permission to create namespace quotas/limits; its managed cluster role is not broadened. Existing namespaces and unrelated applications are not changed.

After delivery, wait for both deployments, inspect Paprika's Application and Release health and verify the HTTPS `/api/code/health` endpoint. Run `python3 scripts/verify-code-api.py` for the real HTTP grading and sandbox probes. Exercise correct/incorrect JavaScript and Python submissions, a timeout, a network-denial probe and a service-token absence probe. Check that all completed jobs are deleted. The intended hostname `brainbuilder.apps.deephost.benebsworth.com` uses the existing Vultr Gateway and wildcard certificate/DNS. If Paprika CLI authentication is current, the rendered workloads can also be delivered with `paprika apply --name brainbuilder -n brainbuilder -f ...`; the CR workflow avoids changing CLI authentication.

For shared Mac cache errors, run the affected Go command with a private `GOCACHE=$(mktemp -d)` and delete only that directory afterwards. Never clean the shared Go build cache.

Release `20261005-a2`, which takes JavaScript and Python only, is published publicly and deployed through Paprika. The Application is Healthy and Release is Complete; all real HTTPS grading/isolation checks passed and execution Jobs were cleaned up. Exact digests and evidence are recorded in `deploy/image-review.json`.
