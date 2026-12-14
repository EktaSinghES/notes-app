// API tests with the in-memory store. Run: npm test (also run by GitHub Actions).
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');

let server, base;
before(() => new Promise(r => { server = app.listen(0, () => { base = `http://localhost:${server.address().port}`; r(); }); }));
after(() => server.close());

const post = text => fetch(`${base}/api/notes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });

test('health check responds', async () => {
  const r = await fetch(`${base}/health`);
  assert.strictEqual(r.status, 200);
});

test('a note can be added and listed', async () => {
  assert.strictEqual((await post('Buy milk')).status, 201);
  const notes = await (await fetch(`${base}/api/notes`)).json();
  assert.ok(notes.some(n => n.text === 'Buy milk'));
});

test('empty notes are rejected', async () => {
  assert.strictEqual((await post('   ')).status, 400);
});

test('a note can be deleted', async () => {
  const note = await (await post('Temporary')).json();
  assert.strictEqual((await fetch(`${base}/api/notes/${note.id}`, { method: 'DELETE' })).status, 204);
});
