const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { generateToken } = require('../src/utils/auth');
const MockUser = require('./mocks/User');
const MockProject = require('./mocks/Project');

// Replace Project and User models with mocks
jest.mock('../src/models/Project', () => require('./mocks/Project'));
jest.mock('../src/models/User', () => require('./mocks/User'));

let authToken;
let testUser;
let testProject;
let server;

beforeAll(async () => {
  // Create a test user
  testUser = await MockUser.create({
    name: 'Test User',
    email: 'test@test.com',
    password: 'testpass123',
    role: 'admin',
  });

  // Generate auth token for the test user
  authToken = generateToken(testUser);
  
  // Create server instance
  const PORT = process.env.PORT || 5001;
  server = app.listen(PORT);
});

beforeEach(async () => {
  // Reset mock data
  MockProject._reset();
  
  // Create a test project before each test
  testProject = await MockProject.create({
    title: 'Test Project Title',
    description: 'Test project description',
    status: 'قيد التنفيذ',
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    createdBy: testUser._id,
    teamMembers: [],
    tasks: [
      { title: 'Task 1', status: 'قيد التنفيذ' },
      { title: 'Task 2', status: 'مكتمل' },
      { title: 'Task 3', status: 'مكتمل' }
    ]
  });
});

afterAll(async () => {
  // Reset mock data
  MockProject._reset();
  MockUser._reset();
  
  // Close server if it exists
  if (server) {
    await new Promise((resolve) => {
      server.close(() => {
        resolve();
      });
    });
  }
});

describe('Project API Tests', () => {
  describe('GET /api/projects', () => {
    test('should get all projects when authenticated', async () => {
      const response = await request(app)
        .get('/api/projects')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(Array.isArray(response.body.data.projects)).toBeTruthy();
      expect(response.body.data.projects.length).toBeGreaterThan(0);
    });

    test('should return 401 when not authenticated', async () => {
      const response = await request(app).get('/api/projects');

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/projects', () => {
    test('should create a new project when authenticated', async () => {
      jest.setTimeout(15000); // Increase timeout to 15 seconds
      const newProject = {
        title: 'New Project Title',
        description: 'New project description',
        startDate: new Date(),
        endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        status: 'جديد',
        teamMembers: []
      };

      const response = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newProject);

      expect(response.status).toBe(201);
      expect(response.body.status).toBe('success');
      expect(response.body.data.project.title).toBe(newProject.title);
      expect(response.body.data.project.createdBy._id.toString()).toBe(testUser._id.toString());
    });

    test('should return 400 when required fields are missing', async () => {
      const response = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/projects/:id', () => {
    test('should get project by id when authenticated', async () => {
      const response = await request(app)
        .get(`/api/projects/${testProject._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.project._id.toString()).toBe(testProject._id.toString());
    });

    test('should return 404 for non-existent project', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/projects/${nonExistentId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('PUT /api/projects/:id', () => {
    test('should update project when authenticated', async () => {
      const updates = {
        title: 'Updated Project Title',
        status: 'مكتمل',
      };

      const response = await request(app)
        .put(`/api/projects/${testProject._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updates);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.project.title).toBe(updates.title);
      expect(response.body.data.project.status).toBe(updates.status);
    });
  });

  describe('DELETE /api/projects/:id', () => {
    test('should delete project when authenticated', async () => {
      const response = await request(app)
        .delete(`/api/projects/${testProject._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');

      // Verify project is deleted
      const deletedProject = await MockProject.findById(testProject._id).exec();
      expect(deletedProject).toBeNull();
    });
  });

  describe('POST /api/projects/:id/team', () => {
    test('should add team member to project', async () => {
      const newTeamMember = await MockUser.create({
        name: 'Team Member',
        email: 'team@test.com',
        password: 'teampass123',
      });

      const response = await request(app)
        .post(`/api/projects/${testProject._id}/team`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ userId: newTeamMember._id });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.project.teamMembers).toContainEqual(
        expect.objectContaining({
          _id: newTeamMember._id.toString(),
        })
      );
    });
  });

  describe('DELETE /api/projects/:id/team/:userId', () => {
    test('should remove team member from project', async () => {
      const teamMember = await MockUser.create({
        name: 'Team Member',
        email: 'team@test.com',
        password: 'teampass123',
      });

      // First add the team member
      testProject.teamMembers.push(teamMember._id);
      await testProject.save();

      const response = await request(app)
        .delete(`/api/projects/${testProject._id}/team/${teamMember._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.project.teamMembers).not.toContainEqual(
        expect.objectContaining({
          _id: teamMember._id.toString(),
        })
      );
    });
  });

  describe('GET /api/projects/:id/stats', () => {
    test('should get project statistics', async () => {
      // Create a project with tasks
      const projectWithTasks = await MockProject.create({
        title: 'Project with Tasks',
        description: 'Test project with tasks',
        status: 'قيد التنفيذ',
        createdBy: testUser._id,
        tasks: [
          { title: 'Task 1', status: 'مكتمل' },
          { title: 'Task 2', status: 'قيد التنفيذ' },
          { title: 'Task 3', status: 'مكتمل' }
        ]
      });

      const response = await request(app)
        .get(`/api/projects/${projectWithTasks._id}/stats`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.stats).toHaveProperty('totalTasks');
      expect(response.body.data.stats).toHaveProperty('completedTasks');
      expect(response.body.data.stats).toHaveProperty('completionPercentage');
    });
  });
});