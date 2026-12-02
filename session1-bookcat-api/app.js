require('dotenv').config();
const express = require('express');
const sql = require('mssql');

const app = express();
app.use(express.json()); // Required to read JSON bodies in POST and PUT

const dbConfig = {
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: { trustServerCertificate: true },
};

// GET all authors
app.get('/authors', async (req, res) => {
  let pool;
  try {
    pool = await sql.connect(dbConfig);
    const result = await pool.request().query('SELECT * FROM Author');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (pool) await pool.close();
  }
});

// GET one author by ID
app.get('/authors/:id', async (req, res) => {
  let pool;
  try {
    pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('id', sql.Int, Number(req.params.id))
      .query('SELECT * FROM Author WHERE AuthorID = @id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Author not found' });
    }
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (pool) await pool.close();
  }
});

// POST a new author
app.post('/authors', async (req, res) => {
  const { id, name } = req.body;
  let pool;
  try {
    pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, Number(id))
      .input('name', sql.NVarChar, name)
      .query('INSERT INTO Author (AuthorID, Name) VALUES (@id, @name)');

    const created = await pool.request()
      .input('id', sql.Int, Number(id))
      .query('SELECT * FROM Author WHERE AuthorID = @id');

    res.status(201).json(created.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (pool) await pool.close();
  }
});

// PUT (update) an existing author
app.put('/authors/:id', async (req, res) => {
  const { name } = req.body;
  let pool;
  try {
    pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('id', sql.Int, Number(req.params.id))
      .input('name', sql.NVarChar, name)
      .query('UPDATE Author SET Name = @name WHERE AuthorID = @id');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Author not found' });
    }

    const updated = await pool.request()
      .input('id', sql.Int, Number(req.params.id))
      .query('SELECT * FROM Author WHERE AuthorID = @id');

    res.json(updated.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (pool) await pool.close();
  }
});

// DELETE an author
app.delete('/authors/:id', async (req, res) => {
  let pool;
  try {
    pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('id', sql.Int, Number(req.params.id))
      .query('DELETE FROM Author WHERE AuthorID = @id');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Author not found' });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (pool) await pool.close();
  }
});

app.listen(3000, () => {
  console.log('Listening on port 3000');
});