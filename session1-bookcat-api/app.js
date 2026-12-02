const express = require('express');
const sql = require('mssql');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello! The Bookcat API server is running.');
});

app.get('/db-test', async (req, res) => {
  try {
    const pool = await sql.connect({
      server: 'localhost',
      port: 1433,
      database: 'NPBookstore',
      user: 'NPBookStore',
      password: 'NPBookStore',
      options: { trustServerCertificate: true },
    });
    const result = await pool.request()
      .query('SELECT COUNT(*) AS Total FROM Author');
    await pool.close();
    res.json({ connected: true, authors: result.recordset[0].Total });
  } catch (err) {
    res.status(500).json({ connected: false, error: err.message });
  }
});

app.listen(3000, () => {
  
  console.log('Listening on port 3000');
});