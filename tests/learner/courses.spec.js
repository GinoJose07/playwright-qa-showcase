import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { CoursesPage } from '../pages.js';

test('learner cannot add courses', async ({ page }) => {
  await page.goto('/');
  await expect(new CoursesPage(page).titleInput).toBeHidden();

  // The server must refuse too, not only hide the form.
  const response = await page.request.post('/courses', { form: { title: 'Not allowed' } });
  expect(response.status()).toBe(403);
});

test('learner can complete a course', { tag: '@writes-data' }, async ({ page, playwright, baseURL }) => {
  // Each run creates its own course through the admin session, so tests never share data.
  const title = `Course ${randomUUID()}`;
  const admin = await playwright.request.newContext({
    baseURL,
    storageState: 'playwright/.auth/admin.json',
  });
  await admin.post('/courses', { form: { title } });
  await admin.dispose();

  await page.goto('/');
  const course = new CoursesPage(page).course(title);
  await course.getByRole('button', { name: 'Mark complete' }).click();
  await expect(course).toContainText('Completed');
  await expect(course.getByRole('button')).toBeHidden();
});
