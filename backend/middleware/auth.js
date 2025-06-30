const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  try {
    console.log('🔐 Auth middleware - Headers:', req.headers);
    const token = req.headers.authorization?.split(" ")[1];
    console.log('🔐 Auth middleware - Token:', token ? 'Present' : 'Missing');
    
    if (!token) {
      console.log('🔐 Auth middleware - No token provided');
      return res.status(401).json({ 
        message: "Token missing",
        timestamp: new Date().toISOString()
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error('🔐 Auth middleware - JWT_SECRET not configured');
      return res.status(500).json({ 
        message: "Server configuration error",
        timestamp: new Date().toISOString()
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('🔐 Auth middleware - Decoded user:', decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('🔐 Auth middleware - Token verification failed:', err.message);
    res.status(403).json({ 
      message: "Token invalid or expired",
      timestamp: new Date().toISOString()
    });
  }
}

// Specific role middleware functions
function isPPABP(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        message: "Authentication required",
        timestamp: new Date().toISOString()
      });
    }
    
    if (req.user.role !== "ppabp") {
      return res.status(403).json({ 
        message: "PPABP access required",
        timestamp: new Date().toISOString()
      });
    }
    next();
  } catch (err) {
    console.error('🔐 isPPABP middleware error:', err);
    res.status(500).json({ 
      message: "Authorization error",
      timestamp: new Date().toISOString()
    });
  }
}

function isBendahara(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        message: "Authentication required",
        timestamp: new Date().toISOString()
      });
    }
    
    if (req.user.role !== "bendahara") {
      return res.status(403).json({ 
        message: "Bendahara access required",
        timestamp: new Date().toISOString()
      });
    }
    next();
  } catch (err) {
    console.error('🔐 isBendahara middleware error:', err);
    res.status(500).json({ 
      message: "Authorization error",
      timestamp: new Date().toISOString()
    });
  }
}

function isPPK(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        message: "Authentication required",
        timestamp: new Date().toISOString()
      });
    }
    
    if (req.user.role !== "ppk") {
      return res.status(403).json({ 
        message: "PPK access required",
        timestamp: new Date().toISOString()
      });
    }
    next();
  } catch (err) {
    console.error('🔐 isPPK middleware error:', err);
    res.status(500).json({ 
      message: "Authorization error",
      timestamp: new Date().toISOString()
    });
  }
}

function isPPSPM(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        message: "Authentication required",
        timestamp: new Date().toISOString()
      });
    }
    
    if (req.user.role !== "ppspm") {
      return res.status(403).json({ 
        message: "PPSPM access required",
        timestamp: new Date().toISOString()
      });
    }
    next();
  } catch (err) {
    console.error('🔐 isPPSPM middleware error:', err);
    res.status(500).json({ 
      message: "Authorization error",
      timestamp: new Date().toISOString()
    });
  }
}

function isUser(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        message: "Authentication required",
        timestamp: new Date().toISOString()
      });
    }
    
    if (req.user.role !== "user") {
      return res.status(403).json({ 
        message: "User access required",
        timestamp: new Date().toISOString()
      });
    }
    next();
  } catch (err) {
    console.error('🔐 isUser middleware error:', err);
    res.status(500).json({ 
      message: "Authorization error",
      timestamp: new Date().toISOString()
    });
  }
}

// REMOVE: // Legacy admin middleware for backward compatibility
function isPPABPOnly(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        message: "Authentication required",
        timestamp: new Date().toISOString()
      });
    }
    // Only PPABP can access
    if (req.user.role !== "ppabp") {
      return res.status(403).json({ 
        message: "PPABP access required",
        timestamp: new Date().toISOString()
      });
    }
    next();
  } catch (err) {
    console.error('🔐 isPPABPOnly middleware error:', err);
    res.status(500).json({ 
      message: "Authorization error",
      timestamp: new Date().toISOString()
    });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    try {
      console.log('🔐 AuthorizeRoles middleware - User:', req.user);
      console.log('🔐 AuthorizeRoles middleware - Allowed roles:', allowedRoles);
      console.log('🔐 AuthorizeRoles middleware - User role:', req.user?.role);
      
      if (!req.user) {
        console.log('🔐 AuthorizeRoles middleware - No user found');
        return res.status(401).json({ 
          message: "Authentication required",
          timestamp: new Date().toISOString()
        });
      }
      
      if (!allowedRoles.includes(req.user.role)) {
        console.log('🔐 AuthorizeRoles middleware - Access denied for role:', req.user.role);
        return res.status(403).json({ 
          message: "Access denied for your role",
          timestamp: new Date().toISOString()
        });
      }
      
      console.log('🔐 AuthorizeRoles middleware - Access granted');
      next();
    } catch (err) {
      console.error('🔐 AuthorizeRoles middleware error:', err);
      res.status(500).json({ 
        message: "Authorization error",
        timestamp: new Date().toISOString()
      });
    }
  };
}

module.exports = { 
  auth, 
  isPPABP, 
  isBendahara, 
  isPPK, 
  isPPSPM, 
  isUser, 
  isPPABPOnly, 
  authorizeRoles 
};
