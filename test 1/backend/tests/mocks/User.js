const mongoose = require('mongoose');
const MockBase = require('./MockBase');
const mockUsers = new Map();

class MockUser extends MockBase {
  constructor(data) {
    super({
      _id: data._id || new mongoose.Types.ObjectId(),
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role || 'user',
      createdAt: data.createdAt || new Date(),
      updatedAt: data.updatedAt || new Date(),
    });

    this.comparePassword = function(password) {
      return Promise.resolve(this.password === password);
    };

    this.save = function() {
      mockUsers.set(this._id.toString(), {
        _id: this._id,
        name: this.name,
        email: this.email,
        password: this.password,
        role: this.role,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt
      });
      return Promise.resolve(this);
    };

    this.toString = function() {
      return this._id.toString();
    };

    this.toObject = function() {
      return {
        _id: this._id,
        name: this.name,
        email: this.email,
        password: this.password,
        role: this.role,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt
      };
    };
  }
}

MockUser.create = async (data) => {
  const user = new MockUser(data);
  await user.save();
  return user;
};

MockUser.findOne = async (query) => {
  let user = null;
  
  if (query._id) {
    user = mockUsers.get(query._id.toString());
  } else if (query.email) {
    user = Array.from(mockUsers.values()).find(u => u.email === query.email);
  }

  if (!user) {
    return null;
  }

  return new MockUser(user);
};

MockUser.deleteMany = () => {
  mockUsers.clear();
  return Promise.resolve({ ok: 1, n: 0 });
};

MockUser._reset = () => {
  mockUsers.clear();
};

module.exports = MockUser;