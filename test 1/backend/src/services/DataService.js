const path = require('path');
const bcrypt = require('bcryptjs');
const ValidationService = require('./ValidationService');
const FileService = require('./FileService');
const config = require('../config/config');

class DataService {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.dataFiles = {
      users: path.join(dataDir, 'users.json'),
      projects: path.join(dataDir, 'projects.json'),
      tasks: path.join(dataDir, 'tasks.json')
    };
    this.initializeDataFiles();
  }

  async initializeDataFiles() {
    try {
      for (const type in this.dataFiles) {
        const filePath = this.dataFiles[type];
        const exists = await FileService.readJsonFile(filePath);
        if (!exists) {
          await FileService.writeJsonFile(filePath, { [type]: [] });
        }
      }
    } catch (error) {
      console.error('Error initializing data files:', error);
    }
  }

  async readData(type) {
    try {
      const data = await FileService.readJsonFile(this.dataFiles[type]);
      return data ? data[type] : [];
    } catch (error) {
      console.error(`Error reading ${type} data:`, error);
      return [];
    }
  }

  async writeData(type, data) {
    try {
      await FileService.writeJsonFile(this.dataFiles[type], { [type]: data });
    } catch (error) {
      console.error(`Error writing ${type} data:`, error);
      throw new Error(`حدث خطأ أثناء حفظ البيانات`);
    }
  }

  async findUser(query) {
    const users = await this.readData('users');
    if (query.email) {
      return users.find(user => user.email === query.email);
    }
    if (query.id) {
      return users.find(user => user.id === query.id);
    }
    return null;
  }

  async createUser(userData) {
    try {
      // التحقق من صحة البيانات
      ValidationService.validateEmail(userData.email);
      ValidationService.validatePassword(userData.password);
      ValidationService.validateName(userData.name);

      // التحقق من عدم وجود البريد الإلكتروني مسبقاً
      const existingUser = await this.findUser({ email: userData.email });
      if (existingUser) {
        throw new Error('البريد الإلكتروني مستخدم بالفعل');
      }

      const users = await this.readData('users');
      const newUser = {
        id: String(users.length + 1),
        ...userData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // تشفير كلمة المرور قبل الحفظ
      newUser.password = await this.hashPassword(newUser.password);

      users.push(newUser);
      await this.writeData('users', users);

      // عدم إرجاع كلمة المرور في البيانات المُرجعة
      const { password, ...userWithoutPassword } = newUser;
      return userWithoutPassword;
    } catch (error) {
      throw error;
    }
  }

  async comparePassword(password, hash) {
    return bcrypt.compare(password, hash);
  }

  async hashPassword(password) {
    return bcrypt.hash(password, 10);
  }
}

module.exports = new DataService(path.join(__dirname, '..', 'data'));