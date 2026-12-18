// Page objects: locators live here, assertions stay in the specs.
export class SignInPage {
  constructor(page) {
    this.page = page;
    this.error = page.getByRole('alert');
    this.button = page.getByRole('button', { name: 'Sign in' });
  }

  async signIn({ username, password }) {
    await this.page.goto('/');
    await this.page.getByLabel('Username').fill(username);
    await this.page.getByLabel('Password').fill(password);
    await this.button.click();
  }
}

export class CoursesPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Courses' });
    this.titleInput = page.getByLabel('Course title');
  }

  course(title) {
    return this.page.getByRole('listitem').filter({ hasText: title });
  }

  async addCourse(title) {
    await this.titleInput.fill(title);
    await this.page.getByRole('button', { name: 'Add course' }).click();
  }

  async signOut() {
    await this.page.getByRole('button', { name: 'Sign out' }).click();
  }
}
