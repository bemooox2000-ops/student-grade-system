const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const config = require('./src/config/config');
const DataService = require('./src/services/DataService');

dotenv.config();

const app = express();

// Security middleware
app.use(helmet());
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Authentication endpoints
app.post('/api/users/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await DataService.findUser({ email });

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
      });
    }

    const isMatch = await DataService.comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    const userData = { ...user };
    delete userData.password;

    res.json({
      status: 'success',
      data: {
        user: userData,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      status: 'error',
      message: 'حدث خطأ أثناء تسجيل الدخول'
    });
  }
});

app.post('/api/users/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'الرجاء إدخال جميع البيانات المطلوبة'
      });
    }

    // سيتم التحقق من صحة البيانات داخل createUser
    const user = await DataService.createUser({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'user'
    });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      status: 'success',
      data: {
        user,
        token
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      status: 'error',
      message: 'حدث خطأ أثناء التسجيل'
    });
  }
});

app.get('/', (req, res) => {
  res.json({ 
    status: 'success',
    message: 'مرحباً بك في واجهة برمجة التطبيقات لنظام إدارة المشاريع' 
  });
});

const { handleError } = require('./src/utils/errors');

// Error handling middleware
app.use((err, req, res, next) => {
  handleError(err, res);
});

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});