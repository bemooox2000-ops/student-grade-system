const mockDb = require('./mocks/db');

module.exports = {
  setupTestDB: async () => {
    // No real DB connection needed, using mocks
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-secret';
  },

  closeTestDB: async () => {
    // Clear mock data
    mockDb.projects.find.mockClear();
    mockDb.projects.findById.mockClear();
    mockDb.projects.create.mockClear();
    mockDb.projects.findByIdAndUpdate.mockClear();
    mockDb.projects.findByIdAndDelete.mockClear();
  },

  clearTestDB: async () => {
    // Reset mock data between tests
    mockDb.projects.find.mockClear();
    mockDb.projects.findById.mockClear();
    mockDb.projects.create.mockClear();
    mockDb.projects.findByIdAndUpdate.mockClear();
    mockDb.projects.findByIdAndDelete.mockClear();
  }
};