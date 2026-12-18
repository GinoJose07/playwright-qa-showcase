import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { CoursesPage } from '../pages.js';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('admin sees the add course form', async ({ page }) => {
  await expect(new CoursesPage(page).titleInput).toBeVisible();
});

test('admin can add a course', { tag: '@writes-data' }, async ({ page }) => {
  const courses = new CoursesPage(page);
  const title = `Course ${randomUUID()}`;
  await courses.addCourse(title);
  await expect(courses.course(title)).toBeVisible();
});

test('a title of only spaces is rejected', { tag: '@writes-data' }, async ({ page }) => {
  const courses = new CoursesPage(page);
  await courses.addCourse('   ');
  await expect(page.getByRole('heading', { name: 'Invalid course title' })).toBeVisible();

  await page.goto('/');
  await expect(courses.heading).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: /^\s*$/ })).toHaveCount(0);
});

test('a title may be 100 characters but not 101', { tag: '@writes-data' }, async ({ page }) => {
  const courses = new CoursesPage(page);
  const longest = randomUUID().padEnd(100, 'x');
  await courses.addCourse(longest);
  await expect(courses.course(longest)).toBeVisible();

  // The form caps the input, so the over-long title goes straight to the server.
  const tooLong = `${longest}y`;
  const response = await page.request.post('/courses', { form: { title: tooLong } });
  expect(response.status()).toBe(400);
  await page.reload();
  await expect(courses.course(tooLong)).toHaveCount(0);
});

test('a course title is shown as text, not run as HTML', { tag: '@writes-data' }, async ({ page }) => {
  const courses = new CoursesPage(page);
  const title = `<img src=x> ${randomUUID()}`;
  await courses.addCourse(title);
  await expect(courses.course(title)).toBeVisible();
  await expect(page.getByRole('img')).toHaveCount(0);
});
