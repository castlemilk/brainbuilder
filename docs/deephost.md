# Releasing through Deephost

Use **Brainbuilder release** on the checked `main` revision, target `web`. The isolated Cuttlefish runner builds, checks and publishes `brainbuilder-web.tar.gz` on the matching `web-<short SHA>` GitHub release. Only this archive should be served. Set the DeepHost install command to check the full Git revision. Set its build command to download the matching public archive, verify the SHA-256 from the release and unpack to `dist-deephost`. Keep automatic source builds off. Use target `verify-web` after rollout. Supply the DeepHost release ID and the deployed commit if it differs from the workflow commit.

## What goes where

| Part | Through Deephost? | Why |
| --- | --- | --- |
| The web app | Yes, as a `node` app built from this repository | Deephost imports the Cuttlefish package and serves the folder we name |
| The code checker's API | Not yet | It starts a short-lived Kubernetes job for every check, and reads the private cases from a file only it can see. A Deephost image app gets no Kubernetes permission and takes secrets as environment values only |
| The runner | Not yet | Learners' code needs a fresh, sealed container with no network for each batch. Deephost's shared runtime is for trusted code, as its own guides say |

So the web app moves and the checker stays where it is, with its isolation unchanged. The browser calls the checker at its present address (`VITE_CODE_API_URL`), which already accepts calls from other addresses and still counts each visitor separately. Putting the API and learners' code in one long-lived Deephost container would let submitted code sit beside the private cases, so we don't.

To carry the checker too, Deephost would need a job kind that runs one image once with a deadline, no network, no service token, a read-only root, a non-root user and memory and process limits; an app permission limited to starting that job; and a secret mounted as a file. That is a change to Deephost, not to Brainbuilder.

## The setup

`deploy/deephost/app.json` holds the app's settings. `npm run build:deephost` builds the packages and the web app and lays out `dist-deephost/`:

- `server.js`: a small handler with no dependencies. It serves the files, answers app addresses with `index.html`, supports video ranges and refuses anything outside the site.
- `site/`: the ordinary web build.

Deephost's `static` kind can't be used: it answers 404 for `/practice/pair-indices` and every other address that isn't a file. `npm run test:deephost` checks the handler.

To rehearse the build, use a clean clone on Cuttlefish:

```sh
npm ci --ignore-scripts --no-audit --fund=false
VITE_CODE_API_URL=https://brainbuilder.apps.deephost.benebsworth.com npm run build:deephost
```

## Releasing

A release starts from Deephost's console, from its hosted MCP connection, or by itself on a push to `main` if push deployments are turned on. All three need someone signed in to the Deephost organisation. Leave push deployments off until the first release has been checked.

1. Use the app identity from `app.json` and the archive import settings above. New apps ask visitors to sign in, so set **Deployment access** to **Public**.
2. Deploy the full commit from `main`, production, framework `node`.
3. Attach the address Deephost gives the app, `<organisation>-brainbuilder`, on its shared domain.
4. Wait for the build to succeed and its release to be ready and carrying traffic.
5. Check that the router answers `/healthz` with `ok`. This path returns before app routing. Verify that `/`, `/revision.txt`, one deep link and one video all carry the expected `X-Dh-Release` header. Then submit one right and one wrong JavaScript answer.

**Going back:** choose the earlier release and promote it. Releases are kept whole, so nothing is rebuilt. A first release has nothing earlier to go back to, but the present site is untouched while the new one has its own address.

## Taking over the present address

`brainbuilder.apps.deephost.benebsworth.com` belongs to the existing Paprika release, and its route sends `/` to the old web image. While that rule stands it was there first and wins. Moving the address is a separate, later step:

1. Compare the live site with `main`. Past releases were built from a working copy, so check it holds nothing that `main` lacks.
2. Release the existing chart with `web.enabled=false`. That removes only the `/` rule and the old web image. The checker keeps `/api`.
3. Attach the address to the Deephost app.

Step 2 needs access to the cluster. To go back, release the chart with `web.enabled=true` again.
