import { Router } from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', requireAuth, (req, res) => {
  const { score } = req.body;
  if (score === undefined || score === null) {
    return res.status(400).json({ error: 'score is required' });
  }

  const result = db.prepare(
    'INSERT INTO scores (user_id, score) VALUES (?, ?)'
  ).run(req.user.id, score);

  const record = db.prepare('SELECT * FROM scores WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(record);
});

router.get('/', requireAuth, (req, res) => {
  const scores = db.prepare(
    'SELECT * FROM scores WHERE user_id = ? ORDER BY created_at DESC'
  ).all(req.user.id);
  res.json(scores);
});

export default router;
