import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import users from '../../app/users.json' with { type: 'json' };
import { CoursesPage, SignInPage } from '../pages.js';

test('wrong password shows an error', async ({ page }) => {
  const signInPage = new SignInPage(page);
  await signInPage.signIn({ ...users.learner, password: 'not-the-password' });
  await expect(signInPage.error).toHaveText('Wrong username or password');
  await expect(new CoursesPage(page).heading).toBeHidden();
});

test('signing out ends the session', async ({ page }) => {
  const signInPage = new SignInPage(page);
  const courses = new CoursesPage(page);
  await signInPage.signIn(users.learner);
  const oldCookies = await page.context().cookies();
  await courses.signOut();
  await expect(signInPage.button).toBeVisible();

  // Putting the old cookie back must not restore the session.
  await page.context().addCookies(oldCookies);
  await page.reload();
  await expect(signInPage.button).toBeVisible();
});

test('admin can sign in and add a course with the keyboard only', { tag: '@writes-data' }, async ({ page }) => {
  const courses = new CoursesPage(page);
  const title = `Course ${randomUUID()}`;

  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Username')).toBeFocused();
  await page.keyboard.type(users.admin.username);
  await page.keyboard.press('Tab');
  await page.keyboard.type(users.admin.password);
  await page.keyboard.press('Enter');
  await expect(courses.heading).toBeVisible();

  await page.keyboard.press('Tab'); // Sign out
  await page.keyboard.press('Tab');
  await expect(courses.titleInput).toBeFocused();
  await page.keyboard.type(title);
  await page.keyboard.press('Enter');
  await expect(courses.course(title)).toBeVisible();
});

test('a visitor cannot create a course', async ({ request }) => {
  const response = await request.post('/courses', { form: { title: 'Sneaky course' } });
  expect(response.status()).toBe(403);
});
