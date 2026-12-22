# Truthful course activity completion

Implements [BB-ENG-001 / issue #5](https://github.com/castlemilk/brainbuilder/issues/5). Scope: shared completion rules, web and native adapters, local web storage migration and regression coverage. This does not introduce the learning-evidence ledger or a server reward system.

## Behavior

The Algorithms & Data Structures curriculum has 92 required lessons in version `2`. Completing a lesson adds only that valid lesson ID. Course completion requires every required lesson, in any order. The capstone has no special power to complete skipped lessons. The button consistently says **Complete lesson**; after a capstone completed early, the next lesson link or course outline returns to an outstanding lesson.

`Course.version` identifies the completion requirements. Authors must bump it when required lessons or their completion conditions change. Enrollment schema `1` also snapshots the required IDs. The reader checks both version and ID-set equality, so changing requirements without bumping the version cannot silently count old claims. Reordering the same set does not invalidate activity.

`completeEnrollmentLesson` is a pure transition shared by both clients. Unknown IDs cannot enroll, add a completion or produce a reward transition. Saved status and the number of arbitrary keys are never proof of completion. Only literal `true` values for current required lesson IDs count. An empty course is never complete.

On web, a first completion awards the lesson reward (normally 14 XP), or 50 XP when that action completes the last outstanding requirement. The latter replaces the normal lesson award, preserving the existing reward amounts while correcting their trigger. Repeated actions award nothing. The event adapter advances its current enrollment reference before scheduling React state and rewards; no reward is performed inside a React updater that can be replayed. Native currently has no course-completion XP mutation; its activity transition is idempotent.

## Migration policy

The prior web format stored only `status` and `completedLessons`. It recorded no course version or assessment attempts. The old capstone handler could set all lesson flags, so its all-complete summaries cannot distinguish actual completion from skipped lessons.

| Stored record | Current activity | Preserved history / visible explanation |
| --- | --- | --- |
| Current schema, matching course/version/required set | Retain valid required `true` claims; derive status | Existing history is retained; obsolete IDs cannot contribute |
| Legacy partial record with active status | Retain valid partial activity labels | Original claimed IDs and status are archived with `legacy-partial` and unknown version; UI explicitly says no saved assessment evidence |
| Legacy record claiming complete, or claiming every current required lesson | Start current confirmed activity at zero | Preserve original IDs/status with `legacy-completion-unverified`; UI explains possible skipped lessons and asks the learner to confirm this version lesson by lesson |
| Different course/version/required set or unsupported record schema | Start current activity at zero | Preserve claims and original version with a migration reason and visible notice |
| Malformed record with no usable lesson map | No restored enrollment | No completion, reward or assessment is inferred |

Migration is repeatable: loading the normalized record again does not append the same history or reset newly confirmed activity. Historical claims remain available in the stored enrollment even after reconfirmation. Other course entries in the web storage map are preserved. No historical answers, timestamps, quiz scores or attempts are fabricated, and existing XP is not reconstructed or corrected from the old summary.

Native storage saves versioned enrollment alongside the lesson IDs used by earlier app versions. Earlier ID lists are restored through the same migration rules. Progress remains local to each device.

## Meaning of progress

These flags represent the application's activity-completion condition. They do **not** prove recall, delayed retention, transfer or mastery. Existing quiz gates and lab callbacks remain in place. The separate learning-evidence contract must govern any future checked-evidence claim; a certificate label here is the prototype's completion display, not a new credentialing system.

## Verification

The shared courseware tests cover multiple lesson orders, duplicate actions, unknown IDs, empty curricula, changed requirements and repeatable migration. The web tests cover batched submissions, cross-tab changes, legacy claims and storage failures. The native tests cover completion gates and saved progress. Browser journeys cover completing the capstone early and returning to it as the last outstanding lesson.
