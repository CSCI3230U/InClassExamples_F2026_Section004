import express from 'express';
import { DatabaseSync } from 'node:sqlite';

const app = express();
const PORT = 3001;

// middleware
app.use(express.json());

const db = new DatabaseSync('favourites.db');

// database setup
db.exec(`
  CREATE TABLE IF NOT EXISTS favourites (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    image TEXT
  )
`);

// prepared statements
const selectAll = db.prepare("SELECT id, title, image FROM favourites ORDER BY title"); 
const upsert = db.prepare("INSERT OR REPLACE INTO favourites (id, title, image) VALUES (?, ?, ?)");
const deleteOne = db.prepare("DELETE FROM favourites WHERE id = ? ");

// data (in-memory - for now)
// const favourites = new Map();

// routes

// GET -> get favourites (read)
app.get('/api/favourites', (request, response) => {
    // response.json([...favourites.values()]);
    response.json(selectAll.all());
});

// PUT -> add/replace favourites (write)
app.put('/api/favourites/:id', (request, response) => {
    // favourites.set(request.params.id, request.body);
    const { title, image } = request.body ?? {};

    if (!title) {
        return response.status(400).json({ error: 'Title is required'});
    }
    upsert.run(request.params.id, title, image ?? null);

    response.status(204).end();
});

// DELETE -> delete favourites (write)
app.delete('/api/favourites/:id', (request, response) => {
    // favourites.delete(request.params.id);
    deleteOne.run(request.params.id);

    response.status(204).end();
});

app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`);
});