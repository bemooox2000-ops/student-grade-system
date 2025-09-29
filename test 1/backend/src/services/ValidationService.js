const { AppError } = require('../utils/errors');

class ValidationService {
  static validateEmail(email) {
    if (!email) {
      throw new AppError('الرجاء إدخال البريد الإلكتروني', 400);
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new AppError('البريد الإلكتروني غير صالح', 400);
    }
    return true;
  }

  static validatePassword(password) {
    if (!password) {
      throw new AppError('الرجاء إدخال كلمة المرور', 400);
    }
    if (password.length < 6) {
      throw new AppError('كلمة المرور يجب أن تكون 6 أحرف على الأقل', 400);
    }
    return true;
  }

  static validateName(name) {
    if (!name) {
      throw new AppError('الرجاء إدخال الاسم', 400);
    }
    if (name.trim().length < 2) {
      throw new AppError('الاسم يجب أن يكون حرفين على الأقل', 400);
    }
    return true;
  }
}

module.exports = ValidationService;