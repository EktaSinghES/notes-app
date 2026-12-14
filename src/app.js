// Express app: serves the web page and a small REST API for notes.
const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/health', (req, res) => res.json({ status: 'ok', storage: db.kind }));

app.get('/api/notes', async (req, res, next) => {
  try { res.json(await db.list()); } catch (e) { next(e); }
});

app.post('/api/notes', async (req, res, next) => {
  const text = String((req.body && req.body.text) || '').trim();
  if (!text) return res.status(400).json({ error: 'text is required' });
  if (text.length > 500) return res.status(400).json({ error: 'text is too long (max 500)' });
  try { res.status(201).json(await db.add(text)); } catch (e) { next(e); }
});

app.delete('/api/notes/:id', async (req, res, next) => {
  try { (await db.remove(req.params.id)) ? res.status(204).end() : res.status(404).json({ error: 'not found' }); }
  catch (e) { next(e); }
});

app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'internal error' }); });

module.exports = app;
