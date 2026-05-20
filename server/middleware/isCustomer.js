const isCustomer = (req, res, next) => {
  if (req.user.role_id !== 3)
    return res.status(403).json({ message: 'Access denied. Customers only.' });
  next();
};

module.exports = isCustomer;