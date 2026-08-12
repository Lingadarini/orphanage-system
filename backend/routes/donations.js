const express = require('express');
const router  = express.Router();
const db      = require('../config/db');
const { body, validationResult } = require('express-validator');
const auth    = require('../middleware/auth');
const { sendDonationEmail } = require('../mailer');

const validators = [
  body('orphanage_id').isInt({ min: 1 }),
  body('donor_name').trim().isLength({ min: 2 }),
  body('donor_email').isEmail(),
  body('donor_phone').notEmpty(),
  body('category').isIn(['food','medical','education','clothes']),
  body('donation_type').trim().notEmpty(),
  body('quantity').trim().notEmpty(),
  body('delivery_method').isIn(['courier','self_delivery','pickup']),
];

router.post('/', validators, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(422).json({ success: false, errors: errors.array() });

  const { orphanage_id, donor_name, donor_email, donor_phone, donor_address,
          category, donation_type, quantity, message, delivery_method } = req.body;
  try {
    const [orph] = await db.query(
      `SELECT o.name, d.name AS dname FROM orphanages o
       JOIN districts d ON d.id=o.district_id WHERE o.id=?`, [orphanage_id]);
    if (!orph.length)
      return res.status(404).json({ success: false, message: 'Orphanage not found' });

    const [result] = await db.query(
      `INSERT INTO donations (orphanage_id,orphanage_name,district_name,
         donor_name,donor_email,donor_phone,donor_address,
         category,donation_type,quantity,message,delivery_method)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [orphanage_id, orph[0].name, orph[0].dname,
       donor_name, donor_email, donor_phone, donor_address||null,
       category, donation_type, quantity, message||null, delivery_method||'courier']);

    // Send email notification
    try {
      await sendDonationEmail(
        donor_email, donor_name, orph[0].name,
        category, donation_type, quantity, delivery_method
      );
    } catch (emailErr) {
      console.log('Email error:', emailErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Donation submitted successfully!',
      donation_id: result.insertId
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/stats', auth, async (req, res) => {
  try {
    const [[totals]] = await db.query(`SELECT COUNT(*) AS total,
      SUM(status='pending') AS pending, SUM(status='confirmed') AS confirmed,
      SUM(status='in_transit') AS in_transit, SUM(status='delivered') AS delivered
      FROM donations`);
    const [byCategory] = await db.query(`SELECT category, COUNT(*) AS count FROM donations GROUP BY category`);
    const [recent]     = await db.query(`SELECT * FROM donations ORDER BY created_at DESC LIMIT 5`);
    res.json({ success:true, data:{ totals, byCategory, recent } });
  } catch (err) {
    res.status(500).json({ success:false, message:err.message });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const { status, category, page = 1, limit = 15 } = req.query;
    let sql = 'SELECT * FROM donations WHERE 1=1';
    const params = [];
    if (status)   { sql += ' AND status = ?';   params.push(status); }
    if (category) { sql += ' AND category = ?'; params.push(category); }
    const [countRows] = await db.query(
      sql.replace('SELECT *','SELECT COUNT(*) AS total'), params
    );
    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), (parseInt(page)-1)*parseInt(limit));
    const [rows] = await db.query(sql, params);
    res.json({ success:true, data:rows, total:countRows[0].total, page:parseInt(page) });
  } catch (err) {
    res.status(500).json({ success:false, message:err.message });
  }
});

router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending','confirmed','in_transit','delivered'].includes(status))
      return res.status(422).json({ success:false, message:'Invalid status' });
    await db.query('UPDATE donations SET status=? WHERE id=?', [status, req.params.id]);
    res.json({ success:true, message:'Status updated' });
  } catch (err) {
    res.status(500).json({ success:false, message:err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM donations WHERE id=?', [req.params.id]);
    res.json({ success:true, message:'Deleted' });
  } catch (err) {
    res.status(500).json({ success:false, message:err.message });
  }
});

module.exports = router;