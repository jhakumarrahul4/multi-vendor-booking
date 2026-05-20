const isVendor = (req, res, next) => {
  if (req.user.role_id !== 2)
    return res.status(403).json({ message: "Access denied. Vendors only." });
  next();
};

module.exports = isVendor;
