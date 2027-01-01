import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'غير مصرح بالوصول، يرجى تسجيل الدخول'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'scout-secret-key');

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'الحساب معطل'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'رمز المصادقة غير صالح أو منتهي الصلاحية'
    });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بالوصول إلى هذا المورد'
      });
    }
    next();
  };
};

// Role-based authorization helpers
export const isAdmin = authorize('admin', 'superadmin');
export const isSuperAdmin = authorize('superadmin');
export const isPublisher = authorize('publisher', 'admin', 'superadmin');
export const isLeader = authorize('leader', 'admin', 'superadmin');
export const isParent = authorize('parent');
export const isBeneficiary = authorize('beneficiary');

// Check if user is admin or above
export const isAtLeastAdmin = (req) => ['admin', 'superadmin'].includes(req.user?.role);

// Check if user is publisher or above
export const isAtLeastPublisher = (req) => ['publisher', 'admin', 'superadmin'].includes(req.user?.role);

// Check if user is leader or above
export const isAtLeastLeader = (req) => ['leader', 'publisher', 'admin', 'superadmin'].includes(req.user?.role);

// Check if user owns resource or is admin+
export const authorizeOwnerOrAdmin = (resourceUserIdField = 'user') => {
  return (req, res, next) => {
    const resourceUserId = req.resource?.[resourceUserIdField]?.toString() || req.params[resourceUserIdField];
    if (req.user.role === 'superadmin' || req.user.role === 'admin' || req.user.id === resourceUserId) {
      return next();
    }
    return res.status(403).json({
      success: false,
      message: 'غير مصرح لك بالوصول إلى هذا المورد'
    });
  };
};

export const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'scout-secret-key');
      const user = await User.findById(decoded.id).select('-password');
      if (user && user.isActive) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    next();
  }
};