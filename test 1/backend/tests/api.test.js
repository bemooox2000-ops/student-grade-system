const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { generateToken } = require('../src/utils/auth');
const MockUser = require('./mocks/User');
const MockProject = require('./mocks/Project');

// Replace Project and User models with mocks
jest.mock('../src/models/Project', () => require('./mocks/Project'));
jest.mock('../src/models/User', () => require('./mocks/User'));

describe('Backend API Tests', () => {
  let authToken;
  let userId;
  let projectId;
  let testUser;
  
  // Increase timeout for all tests
  jest.setTimeout(30000);

  beforeAll(async () => {
    // Set test environment
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-jwt-secret';
  });

  beforeEach(async () => {
    // Create test user and generate token
    testUser = await MockUser.create({
      name: 'أحمد محمد',
      email: 'ahmed@test.com',
      password: 'password123',
      role: 'admin'
    });
    userId = testUser._id;
    const token = generateToken(testUser);
    authToken = token;

    // Create a test project
    const response = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'مشروع تجريبي',
        description: 'وصف المشروع التجريبي',
        startDate: '2025-09-28',
        endDate: '2025-10-28',
        status: 'جديد',
      });

    if (response.status === 201) {
      projectId = response.body.data.project._id;
    }
  });

  // Authentication Tests
  describe('Authentication', () => {
    test('Should register a new user', async () => {
      const response = await request(app)
        .post('/api/users/register')
        .send({
          name: 'أحمد محمد',
          email: 'newuser@test.com',
          password: 'password123',
        });

      expect(response.status).toBe(201);
      expect(response.body.data.user).toHaveProperty('name', 'أحمد محمد');
      expect(response.body.data).toHaveProperty('token');
    });

    test('Should login existing user', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          email: 'ahmed@test.com',
          password: 'password123',
        });

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveProperty('token');
    });
  });

  // Project Tests
  describe('Projects', () => {
    test('Should create a new project', async () => {
      const response = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'مشروع تجريبي',
          description: 'وصف المشروع التجريبي',
          startDate: '2025-09-28',
          endDate: '2025-10-28',
          status: 'جديد',
        });

      expect(response.status).toBe(201);
      expect(response.body.data.project).toHaveProperty('title', 'مشروع تجريبي');
      projectId = response.body.data.project._id;
    });

    test('Should get project by ID', async () => {
      const response = await request(app)
        .get(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.project).toHaveProperty('_id', projectId);
    });

    test('Should update project', async () => {
      const response = await request(app)
        .put(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'مشروع تجريبي محدث',
          status: 'قيد التنفيذ',
        });

      expect(response.status).toBe(200);
      expect(response.body.data.project).toHaveProperty('title', 'مشروع تجريبي محدث');
      expect(response.body.data.project).toHaveProperty('status', 'قيد التنفيذ');
    });

    test('Should get all projects', async () => {
      const response = await request(app)
        .get('/api/projects')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.data.projects)).toBeTruthy();
      expect(response.body.data.projects.length).toBeGreaterThan(0);
    });

    test('Should delete project', async () => {
      const response = await request(app)
        .delete(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);

      // Verify project is deleted
      const getResponse = await request(app)
        .get(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(getResponse.status).toBe(404);
    });
  });

  afterAll(() => {
    // No need to close connection in mocked tests
  });

  afterEach(() => {
    // Clear test data after each test
    MockUser._reset();
    MockProject._reset();
  });
});