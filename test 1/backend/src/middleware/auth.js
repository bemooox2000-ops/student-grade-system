const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'غير مصرح لك بالوصول - لم يتم توفير رمز المصادقة'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user
    const user = await User.findOne({ _id: new mongoose.Types.ObjectId(decoded._id) });

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'غير مصرح لك بالوصول - المستخدم غير موجود'
      });
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({
      status: 'error',
      message: 'غير مصرح لك بالوصول - رمز المصادقة غير صالح'
    });
  }
};

module.exports = auth;