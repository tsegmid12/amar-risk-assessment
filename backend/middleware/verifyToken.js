const jwt = require('jsonwebtoken');

module.exports = function verifyToken(req, res, next) {
    const match = req.headers.authorization?.match(/^Bearer (\S+)$/i);
    if (!match) return res.status(401).json({ message: 'Bearer token required' });

    try {
        req.user = jwt.verify(match[1], process.env.JWT_SECRET);
    } catch {
        return res.status(401).json({ message: 'Invalid token' });
    }
    next();
};
