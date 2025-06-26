const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  console.log('Auth middleware - Headers:', req.headers);
  const token = req.headers.authorization?.split(" ")[1];
  console.log('Auth middleware - Token:', token ? 'Present' : 'Missing');
  
  if (!token) return res.status(401).json({ message: "Token missing" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Auth middleware - Decoded user:', decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('Auth middleware - Token verification failed:', err.message);
    res.status(403).json({ message: "Token invalid" });
  }
}

function isAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin only" });
  }
  next();
}

function isBendahara(req, res, next) {
  if (req.user.role !== "bendahara") {
    return res.status(403).json({ message: "Bendahara only" });
  }
  next();
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    console.log('AuthorizeRoles middleware - User:', req.user);
    console.log('AuthorizeRoles middleware - Allowed roles:', allowedRoles);
    console.log('AuthorizeRoles middleware - User role:', req.user?.role);
    
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      console.log('AuthorizeRoles middleware - Access denied');
      return res.status(403).json({ message: "Akses ditolak" });
    }
    console.log('AuthorizeRoles middleware - Access granted');
    next();
  };
}

module.exports = { auth, isAdmin, isBendahara, authorizeRoles };
