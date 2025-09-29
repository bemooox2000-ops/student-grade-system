const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    { 
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

const UserController = {
  // Register new user
  async register(req, res) {
    try {
      const { name, email, password } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: 'البريد الإلكتروني مستخدم بالفعل'
        });
      }

      // Create new user
      const user = new User({
        name,
        email,
        password,
      });

      await user.save();

      // Generate token
      const token = generateToken(user);

      // Return user data without password
      const userData = user.toObject();
      delete userData.password;

      res.status(201).json({
        status: 'success',
        data: {
          user: userData,
          token,
        },
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء التسجيل'
      });
    }
  },

  // Login user
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
        });
      }

      // Check password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({
          status: 'error',
          message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
        });
      }

      // Generate token
      const token = generateToken(user);

      // Update user status
      user.status = 'متصل';
      await user.save();

      // Return user data without password
      const userData = user.toObject();
      delete userData.password;

      res.json({
        status: 'success',
        data: {
          user: userData,
          token,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء تسجيل الدخول'
      });
    }
  },

  // Get current user
  async getCurrentUser(req, res) {
    try {
      const user = await User.findById(req.user._id)
        .select('-password')
        .populate('projects')
        .populate('tasks');

      res.json({
        status: 'success',
        data: { user },
      });
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء جلب بيانات المستخدم'
      });
    }
  },

  async updateProfile(req, res) {
    try {
      const { name, currentPassword, newPassword } = req.body;
      
      // Find the user
      const user = await DataService.findUser({ email: req.user.email });
      if (!user) {
        throw new AppError('المستخدم غير موجود', 404);
      }

      // If updating password, verify current password
      if (newPassword) {
        if (!currentPassword) {
          throw new AppError('يجب إدخال كلمة المرور الحالية', 400);
        }

        const isValidPassword = await DataService.comparePassword(currentPassword, user.password);
        if (!isValidPassword) {
          throw new AppError('كلمة المرور الحالية غير صحيحة', 401);
        }

        // Hash new password
        user.password = await DataService.hashPassword(newPassword);
      }

      // Update name if provided
      if (name) {
        user.name = name;
      }

      user.updatedAt = new Date().toISOString();

      // Save updated user
      const users = await DataService.readData('users');
      const updatedUsers = users.map(u => u.id === user.id ? user : u);
      await DataService.writeData('users', updatedUsers);

      // Return user without password
      const { password, ...userWithoutPassword } = user;

      res.json({
        status: 'success',
        message: 'تم تحديث الملف الشخصي بنجاح',
        data: {
          user: userWithoutPassword
        }
      });
    } catch (error) {
      if (error.isOperational) {
        res.status(error.statusCode).json({
          status: error.status,
          message: error.message
        });
      } else {
        console.error('Update profile error:', error);
        res.status(500).json({
          status: 'error',
          message: 'حدث خطأ أثناء تحديث الملف الشخصي'
        });
      }
    }
  },

  // Get team members
  async getTeamMembers(req, res) {
    try {
      const users = await User.find()
        .select('-password')
        .populate('projects', 'title')
        .populate('tasks', 'title status');

      res.json({
        status: 'success',
        data: { users },
      });
    } catch (error) {
      console.error('Get team members error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء جلب بيانات الفريق'
      });
    }
  },

  // Update user status
  async updateStatus(req, res) {
    try {
      const { status } = req.body;
      const user = await User.findById(req.user._id);

      user.status = status;
      await user.save();

      res.json({
        status: 'success',
        data: { status: user.status },
      });
    } catch (error) {
      console.error('Update status error:', error);
      res.status(500).json({
        status: 'error',
        message: 'حدث خطأ أثناء تحديث الحالة'
      });
    }
  },
};

module.exports = UserController;