var Todos = require('../models/todoModel');

module.exports = function(app){
  app.get('/api/setupTodos', async function(req,res){
      //seed data
      var starterTodos = [
        {
        username:'test',
        todo:'buy sandwich',
        isDone: false,
        hasAttachment: false,
      },
      {
        username:'test',
        todo:'eat sandwich',
        isDone: false,
        hasAttachment:false
      },{
        username:'test',
        todo:'sleep',
        isDone:false,
        hasAttachment:false
      }
    ]
    try {
      res.send(await Todos.create(starterTodos));
    } catch {
      res.status(500).json({ error: 'Could not create example tasks.' });
    }
  });
};
