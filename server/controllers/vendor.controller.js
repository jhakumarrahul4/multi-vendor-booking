const pool = require('../db');

const getAllVendors = async (req, res) => {
  try {
    const { city, category } = req.query;
    let query = `SELECT v.*, u.name as owner_name FROM vendors v 
                 JOIN users u ON v.user_id = u.id WHERE v.is_approved = true`;
    const params = [];

    if (city) { params.push(city); query += ` AND LOWER(v.city) = LOWER($${params.length})`; }
    if (category) { params.push(category); query += ` AND LOWER(v.category) = LOWER($${params.length})`; }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getVendorById = async (req, res) => {
  try {
    const vendor = await pool.query(
      'SELECT v.*, u.name as owner_name FROM vendors v JOIN users u ON v.user_id = u.id WHERE v.id = $1',
      [req.params.id]
    );
    if (vendor.rows.length === 0) return res.status(404).json({ message: 'Vendor not found' });

    const services = await pool.query('SELECT * FROM services WHERE vendor_id = $1', [req.params.id]);
    res.json({ vendor: vendor.rows[0], services: services.rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const setupStorefront = async (req, res) => {
  const { business_name, category, city, description, open_time, close_time } = req.body;
  try {
    await pool.query(
      `UPDATE vendors SET business_name=$1, category=$2, city=$3, 
       description=$4, open_time=$5, close_time=$6 WHERE user_id=$7`,
      [business_name, category, city, description, open_time, close_time, req.user.id]
    );
    res.json({ message: 'Storefront updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getMyProfile = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM vendors WHERE user_id = $1', [req.user.id]);
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const vendor = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
    if (!vendor.rows[0]) return res.json([]);

    const result = await pool.query(
      `SELECT b.*, u.name as customer_name, s.name as service_name,
       sl.slot_date, sl.start_time, sl.end_time
       FROM bookings b
       JOIN users u ON b.customer_id = u.id
       JOIN services s ON b.service_id = s.id
       JOIN slots sl ON b.slot_id = sl.id
       WHERE b.vendor_id = $1
       ORDER BY sl.slot_date DESC`,
      [vendor.rows[0].id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getMyRevenue = async (req, res) => {
  try {
    const vendor = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
    if (!vendor.rows[0]) return res.json({ total: 0, count: 0 });

    const result = await pool.query(
      `SELECT COALESCE(SUM(s.price), 0) as total, COUNT(b.id) as count
       FROM bookings b JOIN services s ON b.service_id = s.id
       WHERE b.vendor_id = $1`,
      [vendor.rows[0].id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAllVendors, getVendorById, setupStorefront, getMyProfile, getMyBookings, getMyRevenue };