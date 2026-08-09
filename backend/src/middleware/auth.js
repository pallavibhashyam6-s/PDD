const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  const token = req.header('Authorization');

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    // Expected format: Bearer <token>
    const cleanToken = token.startsWith('Bearer ') ? token.slice(7).trim() : token;
    const decoded = jwt.verify(cleanToken, process.env.JWT_SECRET || 'super_secret_key');
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};
