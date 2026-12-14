// Entry point: connect to the database (retrying while MongoDB starts), then listen.
const app = require('./app');
const db = require('./db');
const port = Number(process.env.PORT || 3000);

async function start(attempts = 10) {
  for (let i = 1; ; i++) {
    try { await db.connect(); break; }
    catch (err) {
      if (i >= attempts) { console.error('could not connect to database', err.message); process.exit(1); }
      console.log(`database not ready (attempt ${i}/${attempts}), retrying in 3s`);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
  const server = app.listen(port, () => console.log(`notes-app listening on ${port} (storage: ${db.kind})`));
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

start();
