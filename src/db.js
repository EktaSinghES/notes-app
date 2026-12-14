// Note storage: MongoDB when MONGO_URL is set (Docker Compose), otherwise in memory (tests, quick local run).
const { MongoClient, ObjectId } = require('mongodb');

function memoryStore() {
  const notes = [];
  let next = 1;
  return {
    kind: 'memory',
    async connect() {},
    async list() { return [...notes].reverse(); },
    async add(text) { const n = { id: String(next++), text, createdAt: new Date() }; notes.push(n); return n; },
    async remove(id) { const i = notes.findIndex(n => n.id === id); if (i >= 0) notes.splice(i, 1); return i >= 0; }
  };
}

function mongoStore(url) {
  const client = new MongoClient(url, { serverSelectionTimeoutMS: 5000 });
  let col;
  const shape = d => ({ id: String(d._id), text: d.text, createdAt: d.createdAt });
  return {
    kind: 'mongodb',
    async connect() { await client.connect(); col = client.db().collection('notes'); },
    async list() { return (await col.find().sort({ createdAt: -1 }).toArray()).map(shape); },
    async add(text) { const doc = { text, createdAt: new Date() }; const r = await col.insertOne(doc); return shape({ ...doc, _id: r.insertedId }); },
    async remove(id) { if (!ObjectId.isValid(id)) return false; return (await col.deleteOne({ _id: new ObjectId(id) })).deletedCount === 1; }
  };
}

module.exports = process.env.MONGO_URL ? mongoStore(process.env.MONGO_URL) : memoryStore();
