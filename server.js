const express = require('express');
const mysql2 = require('mysql2/promise');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// DB Connection Pool
const pool = mysql2.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'leaderboard_db',
  waitForConnections: true,
  connectionLimit: 10,
});

// Initialize DB tables
async function initDB() {
  const conn = await pool.getConnection();

  // boards table — each leaderboard is a named board
  await conn.query(`
    CREATE TABLE IF NOT EXISTS boards (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      name         VARCHAR(150) NOT NULL,
      description  VARCHAR(300) DEFAULT '',
      metric_label VARCHAR(80)  DEFAULT 'Score',
      created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // entries table — tied to a board via board_id
  await conn.query(`
    CREATE TABLE IF NOT EXISTS entries (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      board_id   INT NOT NULL,
      name       VARCHAR(100) NOT NULL,
      metric     DECIMAL(10,2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
    )
  `);

  conn.release();
  console.log('✅ Database tables ready');
}

const routes = require('./routes/leaderboard')(pool);
app.use('/', routes);

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('❌ Failed to initialize DB:', err.message);
  process.exit(1);
});
