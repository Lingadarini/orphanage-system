const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const { district } = req.query;
    let sql = `SELECT o.*, d.name AS district_name, d.slug AS district_slug
               FROM orphanages o JOIN districts d ON d.id = o.district_id`;
    const params = [];
    if (district) { sql += ' WHERE d.slug = ?'; params.push(district); }
    sql += ' ORDER BY o.name';
    const [rows] = await db.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT o.*, d.name AS district_name FROM orphanages o
       JOIN districts d ON d.id = o.district_id WHERE o.id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;