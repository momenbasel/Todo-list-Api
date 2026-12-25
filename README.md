# Task list

A single-user task list with a local Express API. Add a task, mark it complete, search by title, or filter by status. Deletion asks for confirmation.

## Run locally

Start MongoDB locally, then run these commands with Node.js 22.

~~~sh
npm ci --ignore-scripts
npm start
~~~

Open [the task list](http://127.0.0.1:3000). The default database is on localhost, in the database named `todo`. Set `MONGODB_URI` through your environment to use a different instance. Keep credentials out of tracked files.

This demo binds to loopback and has no authentication. It uses the existing shared `test` list. Keep the service private.

Run `npm test` to check the HTTP routes with mocked persistence. No running database is required for tests.
