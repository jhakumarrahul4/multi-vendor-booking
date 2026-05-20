const pool = require('../db');

const getMyServices = async (req, res) => {
  try {
    const vendor = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
    if (!vendor.rows[0]) return res.json([]);
    const result = await pool.query('SELECT * FROM services WHERE vendor_id = $1', [vendor.rows[0].id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const addService = async (req, res) => {
  const { name, duration_minutes, price } = req.body;
  try {
    const vendor = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
    if (!vendor.rows[0]) return res.status(404).json({ message: 'Vendor not found' });

    const result = await pool.query(
      'INSERT INTO services (vendor_id, name, duration_minutes, price) VALUES ($1,$2,$3,$4) RETURNING *',
      [vendor.rows[0].id, name, duration_minutes, price]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteService = async (req, res) => {
  try {
    const vendor = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
    await pool.query(
      'DELETE FROM services WHERE id = $1 AND vendor_id = $2',
      [req.params.id, vendor.rows[0].id]
    );
    res.json({ message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getMyServices, addService, deleteService };