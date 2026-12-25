const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');
const Todos = require('../models/todoModel');
const { once } = require('node:events');
let server, origin;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  origin = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

function submit(body, method = 'POST') {
  return fetch(origin + '/api/todo', {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
}

test('serves the local task interface', async () => {
  assert.match(await (await fetch(origin)).text(), /My tasks/);
  assert.equal((await fetch(origin + '/assets/tasks.js')).status, 200);
});

test('rejects empty names, invalid flags and malformed ids before storage', async () => {
  for (const body of [{}, { todo: ' ' }, { todo: 'x'.repeat(241) }, { todo: 'x', isDone: 3 }, { id: 'bad' }]) {
    assert.equal((await submit(body)).status, 400);
  }
  assert.equal((await submit({}, 'DELETE')).status, 400);
  assert.equal((await fetch(origin + '/api/todo/bad')).status, 400);
});

test('adds trimmed tasks and toggles only the requested flag', async t => {
  t.mock.method(Todos.prototype, 'save', async function() {
    assert.equal(this.todo, 'Walk');
    assert.equal(this.isDone, false);
    assert.equal(this.username, 'test');
    return this;
  });
  const result = await submit({ todo: ' Walk ' });
  assert.equal(await result.text(), 'success');
  const id = 'a'.repeat(24);
  t.mock.method(Todos, 'findByIdAndUpdate', async (key, update) => {
    assert.equal(id, key);
    assert.deepEqual(update, { $set: { isDone: true } });
    return { _id: id };
  });
  assert.equal((await submit({ id, isDone: true })).status, 200);
});

test('distinguishes missing tasks and storage errors without exposing details', async t => {
  t.mock.method(Todos, 'findByIdAndDelete', async () => null);
  t.mock.method(Todos, 'find', async () => { throw new Error('private database details'); });
  assert.equal((await submit({ id: 'b'.repeat(24) }, 'DELETE')).status, 404);
  const response = await fetch(origin + '/api/todos/test');
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'Could not access tasks.' });
});
