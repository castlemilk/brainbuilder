## Cuttlefish-only CI

Run CI, builds, tests, scheduled checks, packaging and releases on Cuttlefish. Prefer native Cuttlefish workflows. Where GitHub Actions orchestrates jobs, require an approved Cuttlefish-managed self-hosted runner for every job, including reusable workflows, matrices, templates and generated files. Never fall back to GitHub-hosted runners, even for public repositories or free minutes. Do not raise or remove spending caps.

Verify the project, runner labels, OS, architecture, toolchain, isolation and capacity before dispatch. Keep untrusted contributions off privileged rigs and preserve signing, approval and deployment boundaries. If no eligible rig is available, leave the job blocked and report the missing capability. Verify the actual runner and commit before reporting CI success.

One exception, for one release: `.github/workflows/testflight-build-5.yml` may use GitHub-hosted macOS runners to build, sign and upload Brainbuilder 1.0 (5) to TestFlight. The owner starts it and approves it. It covers no other workflow, version or build. Remove this paragraph with the workflow once build 5 is on TestFlight.
