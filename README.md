# Playwright QA showcase

![Playwright QA showcase](docs/banner.svg)

End-to-end tests for a small course app that is included in this repo, so everything runs on your machine with no external site or account. It is a practice project.

## What it shows

- **Role-based sessions**: each role signs in once through the real form and the saved session is reused (`tests/auth.setup.js`).
- **Safe by default**: tests tagged `@writes-data` are skipped unless `ALLOW_DATA_CHANGES=yes`.
- **Page objects**: locators in one place (`tests/pages.js`), using roles and labels.
- **Independent tests**: tests that add data use unique names, so they do not collide.
- **Permission checks**: the UI hides admin actions *and* the server refuses them.
- **CI**: GitHub Actions runs the suite and keeps the HTML report.

## Run it

Needs Node.js 22 or newer. Commands are for PowerShell.

```powershell
npm ci
npx playwright install chromium
npm test                                        # tests that change no data
$env:ALLOW_DATA_CHANGES="yes"; npm test         # all tests
Remove-Item Env:ALLOW_DATA_CHANGES              # back to the safe default
npm run report                                  # open the HTML report
```

## Layout

| Path | Contents |
|---|---|
| `app/` | The app under test and its demo-only logins |
| `tests/guest/` | Signed-out behaviour |
| `tests/admin/` | Admin role |
| `tests/learner/` | Learner role |
| `docs/` | Test plan, test cases and flow diagram |
| `.github/workflows/` | CI run |
| `playwright.config.js` | Projects, data guard, local web server |

The logins in `app/users.json` are made-up values that only work against this local app.

## Test planning

[Test plan template](docs/test-plan-template.md)

[Filled-in example for the demo course app](docs/test-plan-example.md)

[Detailed test cases](docs/test-cases.md)

[Test plan flow diagram](docs/test-plan-flow.md)
