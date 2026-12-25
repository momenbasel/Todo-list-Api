const config = require('./config.json');

module.exports = {
  getDBCon() {
    return process.env.MONGODB_URI || config.url;
  }
};
