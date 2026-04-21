const express = require('express');

module.exports = function (pool) {
  const router = express.Router();

  // ── Home: list all boards ────────────────────────────────────
  router.get('/', async (req, res) => {
    const [boards] = await pool.query(`
      SELECT b.*, COUNT(e.id) AS entry_count
      FROM boards b
      LEFT JOIN entries e ON e.board_id = b.id
      GROUP BY b.id
      ORDER BY b.created_at DESC
    `);
    res.render('home', { boards, success: req.query.success || null });
  });

  // ── Create a new board ───────────────────────────────────────
  router.post('/boards', async (req, res) => {
    const name         = (req.body.name || '').trim();
    const description  = (req.body.description || '').trim();
    const metric_label = (req.body.metric_label || 'Score').trim();

    if (!name) return res.redirect('/');

    const [result] = await pool.query(
      'INSERT INTO boards (name, description, metric_label) VALUES (?, ?, ?)',
      [name, description, metric_label]
    );
    res.redirect(`/boards/${result.insertId}/leaderboard`);
  });

  // ── Delete a board (AJAX) ────────────────────────────────────
  router.delete('/boards/:boardId', async (req, res) => {
    try {
      await pool.query('DELETE FROM boards WHERE id = ?', [req.params.boardId]);
      res.json({ success: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false });
    }
  });

  // ── Entry page for a specific board ─────────────────────────
  router.get('/boards/:boardId/entry', async (req, res) => {
    try {
      const [[board]] = await pool.query('SELECT * FROM boards WHERE id = ?', [req.params.boardId]);
      if (!board) return res.redirect('/');
      res.render('entry', { board, success: null, error: null });
    } catch (err) {
      console.error(err);
      res.redirect('/');
    }
  });

  router.post('/boards/:boardId/entry', async (req, res) => {
    const [[board]] = await pool.query('SELECT * FROM boards WHERE id = ?', [req.params.boardId]);
    if (!board) return res.redirect('/');

    const trimmedName  = (req.body.name || '').trim();
    const parsedMetric = parseFloat(req.body.metric);

    if (!trimmedName || isNaN(parsedMetric)) {
      return res.render('entry', {
        board,
        success: null,
        error: 'Please provide a valid name and numeric metric.',
      });
    }

    try {
      await pool.query(
        'INSERT INTO entries (board_id, name, metric) VALUES (?, ?, ?)',
        [board.id, trimmedName, parsedMetric]
      );
      res.render('entry', {
        board,
        success: `"${trimmedName}" added with score ${parsedMetric}!`,
        error: null,
      });
    } catch (err) {
      console.error(err);
      res.render('entry', { board, success: null, error: 'Database error. Please try again.' });
    }
  });

  // ── Leaderboard display for a specific board ─────────────────
  router.get('/boards/:boardId/leaderboard', async (req, res) => {
    try {
      const [[board]] = await pool.query('SELECT * FROM boards WHERE id = ?', [req.params.boardId]);
      if (!board) return res.redirect('/');

      const [entries] = await pool.query(
        'SELECT id, name, metric, created_at FROM entries WHERE board_id = ? ORDER BY metric DESC',
        [board.id]
      );
      res.render('leaderboard', { board, entries });
    } catch (err) {
      console.error(err);
      res.redirect('/');
    }
  });

  // ── Delete entry (AJAX) ──────────────────────────────────────
  router.delete('/entries/:id', async (req, res) => {
    try {
      await pool.query('DELETE FROM entries WHERE id = ?', [req.params.id]);
      res.json({ success: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false });
    }
  });

  return router;
};
