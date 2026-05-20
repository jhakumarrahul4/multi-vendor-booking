const pool = require('../db');

const generateSlots = async (req, res) => {
  const { service_id, slot_date } = req.body;

  try {
    const vendor = await pool.query('SELECT * FROM vendors WHERE user_id = $1', [req.user.id]);
    if (!vendor.rows[0]) return res.status(404).json({ message: 'Vendor not found' });
    const v = vendor.rows[0];

    if (!v.open_time || !v.close_time)
      return res.status(400).json({ message: 'Set your working hours first' });

    const service = await pool.query(
      'SELECT * FROM services WHERE id = $1 AND vendor_id = $2',
      [service_id, v.id]
    );
    if (!service.rows[0]) return res.status(404).json({ message: 'Service not found' });

    const duration = service.rows[0].duration_minutes;

    // Remove old unbooked slots for this date + service
    await pool.query(
      'DELETE FROM slots WHERE vendor_id=$1 AND service_id=$2 AND slot_date=$3 AND is_booked=false',
      [v.id, service_id, slot_date]
    );

    // Parse times into total minutes
    const [openH, openM] = v.open_time.slice(0, 5).split(':').map(Number);
    const [closeH, closeM] = v.close_time.slice(0, 5).split(':').map(Number);
    let current = openH * 60 + openM;
    const close = closeH * 60 + closeM;

    const slots = [];
    while (current + duration <= close) {
      const sh = Math.floor(current / 60);
      const sm = current % 60;
      const eh = Math.floor((current + duration) / 60);
      const em = (current + duration) % 60;
      const start = `${String(sh).padStart(2,'0')}:${String(sm).padStart(2,'0')}`;
      const end   = `${String(eh).padStart(2,'0')}:${String(em).padStart(2,'0')}`;
      slots.push({ start, end });
      current += duration;
    }

    for (const s of slots) {
      await pool.query(
        'INSERT INTO slots (vendor_id, service_id, slot_date, start_time, end_time) VALUES ($1,$2,$3,$4,$5)',
        [v.id, service_id, slot_date, s.start, s.end]
      );
    }

    res.json({ message: `${slots.length} slots generated successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSlots = async (req, res) => {
  const { vendor_id, service_id, date } = req.query;
  try {
    const result = await pool.query(
      `SELECT * FROM slots WHERE vendor_id=$1 AND service_id=$2 AND slot_date=$3 ORDER BY start_time`,
      [vendor_id, service_id, date]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { generateSlots, getSlots };