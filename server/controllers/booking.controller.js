const pool = require("../db");

const createBooking = async (req, res) => {
  const { slot_id, vendor_id, service_id } = req.body;
  const customer_id = req.user.id;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the row and check availability
    const slot = await client.query(
      "SELECT * FROM slots WHERE id=$1 AND is_booked=false FOR UPDATE",
      [slot_id],
    );
    if (slot.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: "Slot is already booked" });
    }

    await client.query(
      "INSERT INTO bookings (customer_id, slot_id, vendor_id, service_id) VALUES ($1,$2,$3,$4)",
      [customer_id, slot_id, vendor_id, service_id],
    );
    await client.query("UPDATE slots SET is_booked=true WHERE id=$1", [
      slot_id,
    ]);
    await client.query("COMMIT");

    res.json({ message: "Booking successful!" });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ message: "Booking failed" });
  } finally {
    client.release();
  }
};

const getMyBookings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.id, b.created_at, v_user.name as vendor_name,
       s.name as service_name, s.price,
       sl.slot_date, sl.start_time, sl.end_time
       FROM bookings b
       JOIN vendors v ON b.vendor_id = v.id
       JOIN users v_user ON v.user_id = v_user.id
       JOIN services s ON b.service_id = s.id
       JOIN slots sl ON b.slot_id = sl.id
       WHERE b.customer_id=$1 ORDER BY sl.slot_date DESC`,
      [req.user.id],
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

const cancelBooking = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const booking = await client.query(
      "SELECT * FROM bookings WHERE id=$1 AND customer_id=$2",
      [req.params.id, req.user.id],
    );
    if (booking.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Booking not found" });
    }
    await client.query("UPDATE slots SET is_booked=false WHERE id=$1", [
      booking.rows[0].slot_id,
    ]);
    await client.query("DELETE FROM bookings WHERE id=$1", [req.params.id]);
    await client.query("COMMIT");
    res.json({ message: "Booking cancelled" });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(500).json({ message: "Server error" });
  } finally {
    client.release();
  }
};

module.exports = { createBooking, getMyBookings, cancelBooking };
