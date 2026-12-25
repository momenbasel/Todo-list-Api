const express = require('express');
const path = require('path');
const config = require('./config');
const mongoose = require('mongoose');
const setupController = require('./controllers/setupController');
const apiController = require('./controllers/apiController');

const app = express();
app.disable('x-powered-by');
app.use('/assets', express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
setupController(app);
apiController(app);

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  mongoose.connect(config.getDBCon()).then(() => {
    app.listen(port, '127.0.0.1', () => console.log('Task list at http://127.0.0.1:' + port));
  }, () => {
    console.error('Cannot connect to MongoDB. Check the local service or MONGODB_URI.');
    process.exitCode = 1;
  });
}

module.exports = app;
