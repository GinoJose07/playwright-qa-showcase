import { expect, test as setup } from '@playwright/test';
import users from '../app/users.json' with { type: 'json' };
import { CoursesPage, SignInPage } from './pages.js';

// Sign in once per role through the real form, then reuse the saved session.
for (const [role, user] of Object.entries(users)) {
  setup(`sign in as ${role}`, async ({ page }) => {
    await new SignInPage(page).signIn(user);
    await expect(new CoursesPage(page).heading).toBeVisible();
    await expect(page.getByText(user.username)).toBeVisible();
    await page.context().storageState({ path: `playwright/.auth/${role}.json` });
  });
}
