class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

const handleError = (err, res) => {
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message
    });
  }

  // خطأ غير متوقع في الخادم
  console.error('ERROR 💥', err);
  return res.status(500).json({
    status: 'error',
    message: 'حدث خطأ في الخادم! الرجاء المحاولة مرة أخرى.'
  });
};

module.exports = {
  AppError,
  handleError
};