# Test cases: Demo course app

Detailed steps for the cases listed in the [test plan](test-plan-example.md). Results are from a local run on 2026-12-18.

**Setup for all cases:** run `npm start`, then open `http://127.0.0.1:3210`. Logins are in `app/users.json`. Restart the app to reset its data.

## Sign in and out

### TC-01: Sign in as each role
**Priority:** High · **Type:** Positive · **Automated:** `tests/auth.setup.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | Sign in with the admin login | The Courses page shows the admin username |
| 2 | Sign out, then sign in with the learner login | The Courses page shows the learner username |

### TC-02: Wrong password
**Priority:** High · **Type:** Negative · **Automated:** `tests/guest/sign-in.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | Enter the learner username and a wrong password, then select **Sign in** | "Wrong username or password" is shown and no courses are listed |

### TC-03: Sign out ends the session
**Priority:** High · **Type:** Positive · **Automated:** `tests/guest/sign-in.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | Sign in as learner and select **Sign out** | The sign-in form is shown |
| 2 | Put the old session cookie back and reload | The sign-in form is still shown |

## Access control

### TC-04: Admin sees the add course form
**Priority:** High · **Type:** Positive · **Automated:** `tests/admin/courses.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | Sign in as admin | A **Course title** field and **Add course** button are shown |

### TC-05: Visitor cannot create a course
**Priority:** High · **Type:** Security · **Automated:** `tests/guest/sign-in.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | Without signing in, send `POST /courses` with a `title` | Response is 403 |

### TC-06: Learner cannot create a course
**Priority:** High · **Type:** Security · **Automated:** `tests/learner/courses.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | Sign in as learner | No add course form is shown |
| 2 | Send `POST /courses` with a `title` using the learner session | Response is 403 |

## Courses

### TC-07: Admin adds a course
**Priority:** High · **Type:** Positive · **Automated:** `tests/admin/courses.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | Sign in as admin, enter a unique title and select **Add course** | The new course appears in the list |

### TC-08: Learner completes a course
**Priority:** High · **Type:** Positive · **Automated:** `tests/learner/courses.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | As admin, add a course with a unique title, then sign out | The sign-in form is shown |
| 2 | Sign in as learner and select **Mark complete** on that course | The course shows "Completed" and its button is gone |

### TC-09: HTML in a title is shown as text
**Priority:** High · **Type:** Security · **Automated:** `tests/admin/courses.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | As admin, add a course titled `<img src=x> demo` | The title appears exactly as typed |
| 2 | Look at the course list | No image or broken-image icon is shown |

### TC-10: Title of only spaces
**Priority:** Medium · **Type:** Negative · **Automated:** `tests/admin/courses.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | As admin, enter three spaces as the title and select **Add course** | "Invalid course title" is shown |
| 2 | Go back to the course list and reload | No blank course was added |

### TC-11: Title length limit
**Priority:** Medium · **Type:** Boundary · **Automated:** `tests/admin/courses.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | As admin, add a title of exactly 100 characters | The course is added |
| 2 | Send `POST /courses` with a 101-character title using the admin session | Response is 400 and no course is added |

## Accessibility

### TC-12: Keyboard only
**Priority:** Medium · **Type:** Accessibility · **Automated:** `tests/guest/sign-in.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | Using only Tab, typing and Enter, sign in as admin | Focus reaches each field in order and sign in works |
| 2 | Tab to **Course title**, type a title and press Enter | The course is added |

### TC-13: Keyboard focus is visible
**Priority:** Medium · **Type:** Accessibility · **Automated:** `tests/guest/sign-in.spec.js` · **Result:** Pass

| Step | Action | Expected result |
|---|---|---|
| 1 | Tab through the sign-in form | Username, password and **Sign in** each show an outline |
| 2 | Sign in as admin and Tab through the page | **Sign out**, **Course title** and **Add course** each show an outline |
