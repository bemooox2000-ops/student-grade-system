const path = require('path');

module.exports = {
  port: process.env.PORT || 5002,
  jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret_key_here',
  dataDir: path.join(__dirname, '..', 'data'),
  corsOptions: {
    origin: ['http://localhost:3000', 'http://192.168.1.5:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }
};