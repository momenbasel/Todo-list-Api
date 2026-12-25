const get = id => document.getElementById(id);
const filters = document.querySelectorAll('[data-filter]');
let tasks = [];
let filter = 'all';
let busy = false;

function render() {
  const done = tasks.filter(task => task.isDone).length;
  get('summary').textContent = done + ' of ' + tasks.length + ' done';
  get('progress').max = tasks.length || 1;
  get('progress').value = done;
  const query = get('search').value.trim().toLowerCase();
  const matches = tasks.filter(task =>
    (filter === 'all' || Boolean(task.isDone) === (filter === 'done')) &&
    task.todo.toLowerCase().includes(query)
  );
  for (const button of filters) button.setAttribute('aria-pressed', button.dataset.filter === filter);
  const list = get('tasks');
  list.replaceChildren();
  for (const task of matches) {
    const row = get('row').content.firstElementChild.cloneNode(true);
    row.querySelector('span').textContent = task.todo;
    const check = row.querySelector('input');
    check.checked = task.isDone;
    check.addEventListener('change', () => save('POST', { id: task._id, isDone: check.checked }));
    const remove = row.querySelector('button');
    remove.setAttribute('aria-label', 'Delete ' + task.todo);
    remove.addEventListener('click', () => {
      if (window.confirm('Delete “' + task.todo + '”?')) save('DELETE', { id: task._id });
    });
    list.append(row);
  }
  get('status').textContent = matches.length ? '' : tasks.length ? 'No matching tasks.' : 'Add your first task above.';
}

async function save(method, body) {
  if (busy) return;
  busy = true;
  get('retry').hidden = true;
  const controls = document.querySelectorAll('button, input');
  controls.forEach(control => { control.disabled = true; });
  let message = 'Could not refresh tasks. Check the server and try again.';
  try {
    if (method) {
      const response = await fetch('/api/todo', {
        method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      if (!response.ok) {
        message = 'Could not save this change. Refresh the list and try again.';
        throw new Error(message);
      }
      if (!body.id) {
        get('title').value = get('search').value = '';
        filter = 'all';
      }
      message = 'Change saved. Refresh the list to see it.';
    }
    const result = await fetch('/api/todos/test', { cache: 'no-store' });
    if (!result.ok) throw new Error(message);
    tasks = (await result.json()).filter(task => typeof task.todo === 'string');
    render();
  } catch {
    render();
    get('status').textContent = message;
    get('retry').hidden = false;
  } finally {
    busy = false;
    controls.forEach(control => { control.disabled = false; });
    if (body && !body.id) get('title').focus();
  }
}

get('create').addEventListener('submit', event => {
  event.preventDefault();
  const todo = get('title').value.trim();
  if (todo) save('POST', { todo });
  else get('status').textContent = 'Enter a task before adding it.';
});
get('search').addEventListener('input', render);
get('retry').addEventListener('click', () => save());
for (const button of filters) button.addEventListener('click', () => {
  filter = button.dataset.filter;
  render();
});
save();
