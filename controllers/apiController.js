const Todos = require('../models/todoModel');
const bodyParser = require('body-parser');

async function respond(res, query, message) {
  try {
    const task = await query;
    if (!task) return res.status(404).json({ error: 'Task no longer exists.' });
    res.send(message || task);
  } catch {
    res.status(500).json({ error: 'Could not access tasks.' });
  }
}

function validId(id) {
  return typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id);
}

module.exports = function(app) {
  app.use(bodyParser.json());
  app.use(bodyParser.urlencoded({ extended: false }));

  app.get('/api/todos/:uname', (req, res) => {
    respond(res, Todos.find({ username: req.params.uname }));
  });

  app.get('/api/todo/:id', (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid task ID.' });
    respond(res, Todos.findById(req.params.id));
  });

  app.post('/api/todo', (req, res) => {
    const { id, todo, isDone, hasAttachment } = req.body;
    if (id !== undefined && !validId(id)) return res.status(400).json({ error: 'Invalid task ID.' });
    if ((!id || todo !== undefined) && (typeof todo !== 'string' || !todo.trim() || todo.trim().length > 240)) {
      return res.status(400).json({ error: 'Enter 1 to 240 characters.' });
    }
    const fields = {};
    if (todo !== undefined) fields.todo = todo.trim();
    for (const [field, value] of Object.entries({ isDone, hasAttachment })) {
      if (value === undefined) continue;
      if (![true, false, 'true', 'false'].includes(value)) {
        return res.status(400).json({ error: 'Use true or false for task flags.' });
      }
      fields[field] = value === true || value === 'true';
    }
    if (!Object.keys(fields).length) return res.status(400).json({ error: 'No task changes.' });
    if (id) return respond(res, Todos.findByIdAndUpdate(id, { $set: fields }), 'success');
    const task = new Todos({ username: 'test', isDone: false, hasAttachment: false, ...fields });
    respond(res, task.save(), 'success');
  });

  app.delete('/api/todo', (req, res) => {
    if (!validId(req.body.id)) return res.status(400).json({ error: 'Invalid task ID.' });
    respond(res, Todos.findByIdAndDelete(req.body.id), 'success');
  });
};
