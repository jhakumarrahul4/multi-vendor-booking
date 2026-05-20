const pool = require('../db');

const getAllVendors = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT v.*, u.name as owner_name, u.email FROM vendors v
       JOIN users u ON v.user_id = u.id ORDER BY v.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const approveVendor = async (req, res) => {
  try {
    const { approve } = req.body;
    await pool.query('UPDATE vendors SET is_approved=$1 WHERE id=$2', [approve, req.params.id]);
    res.json({ message: approve ? 'Vendor approved' : 'Vendor rejected' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.id, b.created_at,
       cu.name as customer_name,
       vu.name as vendor_name,
       s.name as service_name, s.price,
       sl.slot_date, sl.start_time, sl.end_time
       FROM bookings b
       JOIN users cu ON b.customer_id = cu.id
       JOIN vendors v ON b.vendor_id = v.id
       JOIN users vu ON v.user_id = vu.id
       JOIN services s ON b.service_id = s.id
       JOIN slots sl ON b.slot_id = sl.id
       ORDER BY b.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getPlatformRevenue = async (req, res) => {
  try {
    const revenue = await pool.query(
      'SELECT COALESCE(SUM(s.price), 0) as total_revenue FROM bookings b JOIN services s ON b.service_id = s.id'
    );
    const bookings = await pool.query('SELECT COUNT(*) as total_bookings FROM bookings');
    const vendors  = await pool.query('SELECT COUNT(*) as active_vendors FROM vendors WHERE is_approved=true');

    res.json({
      total_revenue:  revenue.rows[0].total_revenue,
      total_bookings: bookings.rows[0].total_bookings,
      active_vendors: vendors.rows[0].active_vendors,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAllVendors, approveVendor, getAllBookings, getPlatformRevenue };