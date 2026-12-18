# Test plan: Demo course app

A filled-in example of the [template](test-plan-template.md), for the practice app in `app/`.

| | |
|---|---|
| Author | |
| Version / date | 1.0 / 2026-12-18 |
| Status | Draft |
| Related tickets | None (practice project) |

## 1. Objective
Show that each role can do its own tasks, that no one can do another role's tasks, and that entered text is displayed safely.

## 2. Scope
- **In scope:** sign in and out, course list, adding a course (admin), completing a course (learner), access control, display of course titles.
- **Out of scope (and why):** performance and load (single-user practice app), data persistence (state is held in memory by design), account management (the app has none).

## 3. Risks
| Risk | Likelihood (L/M/H) | Impact (L/M/H) | How testing covers it |
|---|---|---|---|
| A learner or visitor can create courses | M | H | TC-05, TC-06 send requests straight to the server |
| A course title runs as HTML in another user's browser | M | H | TC-09 |
| A session stays usable after sign out | L | H | TC-03 puts the old cookie back after sign out |
| Tests change data on an environment where they should not | M | M | Data tests are skipped unless `ALLOW_DATA_CHANGES=yes` |

## 4. Approach
| Level / type | What it checks | Manual or automated | Tool |
|---|---|---|---|
| Smoke | Both roles can sign in (TC-01) | Automated | Playwright |
| Functional | Sign out, add and complete a course | Automated | Playwright |
| Permissions / security | Server refusals, HTML escaping | Automated | Playwright |
| Input validation | Blank and over-long titles | Automated | Playwright |
| Accessibility | Keyboard order and operation | Automated | Playwright |
| Accessibility | Visible focus outline | Automated | Playwright |
| Accessibility | Screen reader | Manual (not yet run) | Screen reader |
| Cross-browser | Chromium only; Firefox and WebKit not covered | Automated | Playwright |

## 5. Environments and data
| Environment | Address | Data changes allowed? |
|---|---|---|
| Local | `http://127.0.0.1:3210` | Only with `ALLOW_DATA_CHANGES=yes` |
| CI (GitHub Actions) | Same, on the runner | Yes, the app is discarded after the run |

- Test accounts and roles: one admin and one learner, demo-only, defined in `app/users.json`.
- How test data is created and cleaned up: tests add uniquely named courses; restarting the app removes them.

## 6. Entry and exit criteria
**Start when:**
- [ ] Dependencies and the Chromium browser are installed
- [ ] Port 3210 is free

**Finish when:**
- [ ] All high-priority cases have run
- [ ] No open critical or high defects, or each one is accepted by a named owner
- [ ] Results are reported

## 7. Test cases
Results are from a local run on 2026-12-18.

| ID | Priority | Preconditions | Steps | Expected result | Result |
|---|---|---|---|---|---|
| TC-01 | High | App running | Sign in as admin, then as learner | Course list is shown | Pass |
| TC-02 | High | Signed out | Sign in with a wrong password | "Wrong username or password" | Pass |
| TC-03 | High | Signed in as learner | Sign out, put the old cookie back, reload | Sign-in form is shown | Pass |
| TC-04 | High | Signed in as admin | Open the course list | Add course form is shown | Pass |
| TC-05 | High | Signed out | Send a create-course request | Refused (403) | Pass |
| TC-06 | High | Signed in as learner | Look for the add form, then send a create-course request | No form; refused (403) | Pass |
| TC-07 | High | Signed in as admin | Add a course | It appears in the list | Pass |
| TC-08 | High | A new course exists | As learner, mark it complete | It shows "Completed" | Pass |
| TC-09 | High | Signed in as admin | Add a course titled `<img src=x>` plus a unique suffix | Shown as text, no image | Pass |
| TC-10 | Medium | Signed in as admin | Submit a title of only spaces | "Invalid course title" | Pass |
| TC-11 | Medium | Signed in as admin | Send a title longer than 100 characters | Refused (400) | Pass |
| TC-12 | Medium | Signed out | Sign in as admin and add a course with the keyboard only | Focus reaches each control in order and the course is added | Pass |
| TC-13 | Medium | Signed out | Tab through the sign-in form, then the admin page | Every control shows a focus outline | Pass |

## 8. Defects
Logged as GitHub issues with steps, expected result, actual result, environment, severity and evidence (the Playwright trace for automated failures).

| Severity | Meaning |
|---|---|
| Critical | Blocks the main flow or loses data; no workaround |
| High | Major feature broken; workaround is painful |
| Medium | Feature partly broken; easy workaround |
| Low | Cosmetic |

## 9. Schedule and owners
| Activity | Owner | Start | End |
|---|---|---|---|
| Automated run | CI, on every push and pull request | | |
| Manual accessibility checks | | | |

## 10. Sign-off
| Name | Role | Decision | Date |
|---|---|---|---|
| | | | |
