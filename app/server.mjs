// Small practice app for the tests. State lives in memory, so a restart resets it.
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const users = Object.values(JSON.parse(readFileSync(new URL('./users.json', import.meta.url))));
const sessions = new Map();
const courses = [
  { id: 1, title: 'Fire safety basics' },
  { id: 2, title: 'Working at height' },
];
const completed = new Set(); // "username:courseId"

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const page = (title, body) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><title>${title}</title><body><main><h1>${title}</h1>${body}</main></body></html>`;

const signInPage = (error = '') =>
  page(
    'Sign in',
    `${error && `<p role="alert">${error}</p>`}
    <form method="post" action="/login">
      <label>Username <input name="username" required></label>
      <label>Password <input name="password" type="password" required></label>
      <button>Sign in</button>
    </form>`,
  );

function coursesPage(user) {
  const items = courses.map((course) => {
    const title = escapeHtml(course.title);
    let status = '';
    if (user.role === 'learner') {
      status = completed.has(`${user.username}:${course.id}`)
        ? '<em>Completed</em>'
        : `<form method="post" action="/courses/${course.id}/complete"><button>Mark complete</button></form>`;
    }
    return `<li><span>${title}</span> ${status}</li>`;
  });

  const addForm =
    user.role === 'admin'
      ? `<form method="post" action="/courses">
          <label>Course title <input name="title" required maxlength="100"></label>
          <button>Add course</button>
        </form>`
      : '';

  return page(
    'Courses',
    `<p>Signed in as <strong>${escapeHtml(user.username)}</strong></p>
    <form method="post" action="/logout"><button>Sign out</button></form>
    <ul aria-label="Courses">${items.join('')}</ul>${addForm}`,
  );
}

createServer(async (req, res) => {
  // Not new URL(): it throws on paths such as "//", which would stop the server.
  const [pathname] = req.url.split('?');
  const token = /(?:^|; )session=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  const user = sessions.get(token);

  const send = (status, html) =>
    res.writeHead(status, { 'content-type': 'text/html; charset=utf-8' }).end(html);
  const goHome = (headers = {}) => res.writeHead(303, { location: '/', ...headers }).end();
  const cookie = (value) => ({ 'set-cookie': `session=${value}; HttpOnly; SameSite=Strict; Path=/` });

  if (req.method === 'GET' && pathname === '/') return send(200, user ? coursesPage(user) : signInPage());
  if (req.method !== 'POST') return send(404, page('Not found', ''));

  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 10_000) return send(413, page('Request too large', ''));
  }
  const form = new URLSearchParams(body);

  if (pathname === '/login') {
    const match = users.find(
      (u) => u.username === form.get('username') && u.password === form.get('password'),
    );
    if (!match) return send(401, signInPage('Wrong username or password'));
    const id = randomUUID();
    sessions.set(id, match);
    return goHome(cookie(id));
  }

  if (!user) return send(403, page('Forbidden', ''));

  if (pathname === '/logout') {
    sessions.delete(token);
    return goHome(cookie('; Max-Age=0'));
  }

  if (pathname === '/courses') {
    if (user.role !== 'admin') return send(403, page('Forbidden', ''));
    const title = form.get('title')?.trim();
    if (!title || title.length > 100) return send(400, page('Invalid course title', ''));
    courses.push({ id: courses.length + 1, title });
    return goHome();
  }

  const completeId = Number(/^\/courses\/(\d+)\/complete$/.exec(pathname)?.[1]);
  if (user.role === 'learner' && courses.some((c) => c.id === completeId)) {
    completed.add(`${user.username}:${completeId}`);
    return goHome();
  }

  return send(404, page('Not found', ''));
}).listen(Number(process.env.PORT ?? 3210), '127.0.0.1');
