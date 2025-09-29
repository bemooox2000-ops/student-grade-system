const mongoose = require('mongoose');
const mockProjects = new Map();
const mockUsers = new Map();
let mockId = 1;

const createObjectId = (id) => {
  if (typeof id === 'number') {
    return mongoose.Types.ObjectId.createFromTime(id);
  }
  return id;
};

const mockDb = {
  users: {
    create: jest.fn((data) => {
      const id = createObjectId(mockId++);
      const user = { _id: id, ...data };
      mockUsers.set(id.toString(), user);
      return Promise.resolve(user);
    }),
    findOne: jest.fn((query) => {
      const findOneResponse = {
        select: jest.fn().mockImplementation(function(fields) {
          return Promise.resolve(this._user);
        }),
        _user: Array.from(mockUsers.values()).find(u => 
          (query._id && u._id.toString() === query._id.toString()) ||
          (query.email && u.email === query.email)
        )
      };
      return findOneResponse;
    })
  },
  projects: {
    find: jest.fn(() => {
      const projects = Array.from(mockProjects.values()).map(p => ({
        ...p,
        save: jest.fn().mockImplementation(async function() {
          mockProjects.set(this._id.toString(), this);
          return this;
        }),
        populate: jest.fn().mockReturnThis(),
      }));

      return {
        populate: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(projects)
      };
    }),
    findById: jest.fn((id) => {
      const project = mockProjects.get(id.toString());
      if (!project) {
        return {
          populate: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(null)
        };
      }

      const mockProject = {
        ...project,
        save: jest.fn().mockImplementation(async function() {
          mockProjects.set(id.toString(), this);
          return this;
        }),
        populate: jest.fn().mockReturnThis(),
      };

      return {
        populate: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockProject)
      };
    }),
    create: jest.fn((data) => {
      // Validate required fields according to schema
      if (!data.title) {
        throw new mongoose.Error.ValidationError({
          errors: {
            title: new mongoose.Error.ValidatorError({
              path: 'title',
              message: 'Path `title` is required.',
              type: 'required'
            })
          },
          message: 'Project validation failed'
        });
      }

      const id = createObjectId(mockId++);
      const project = { 
        _id: id,
        teamMembers: [],
        tasks: [],
        status: 'جديد',
        ...data,
        createdBy: createObjectId(data.createdBy),
        save: jest.fn().mockImplementation(async function() {
          mockProjects.set(this._id.toString(), this);
          return this;
        }),
        populate: jest.fn().mockReturnThis()
      };
      
      mockProjects.set(id.toString(), project);
      return Promise.resolve(project);
    }),
    findByIdAndUpdate: jest.fn((id, data) => {
      const existingProject = mockProjects.get(id.toString());
      if (!existingProject) {
        return {
          populate: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(null)
        };
      }

      const updatedProject = { 
        ...existingProject,
        ...data,
        _id: existingProject._id,
        // Add any other fields that should be preserved
        teamMembers: data.teamMembers || existingProject.teamMembers,
        tasks: data.tasks || existingProject.tasks
      };
      
      // Add save and populate methods
      updatedProject.save = jest.fn().mockImplementation(() => {
        mockProjects.set(id.toString(), updatedProject);
        return Promise.resolve(updatedProject);
      });
      updatedProject.populate = jest.fn().mockReturnValue(updatedProject);
      
      mockProjects.set(id.toString(), updatedProject);

      return {
        populate: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(updatedProject)
      };
    }),
    findByIdAndDelete: jest.fn((id) => {
      const project = mockProjects.get(id.toString());
      if (project) {
        mockProjects.delete(id.toString());
        return Promise.resolve(project);
      }
      return Promise.resolve(null);
    })
  }
};

const Project = require('../../src/models/Project');
const User = require('../../src/models/User');

// Mock the Project model constructor
const mockProject = {
  save: jest.fn().mockImplementation(function() {
    return Promise.resolve(this);
  }),
  populate: jest.fn().mockReturnThis()
};

// Mock the Project model
Project.find = mockDb.projects.find;
Project.findById = mockDb.projects.findById;
Project.create = mockDb.projects.create;
Project.findByIdAndUpdate = mockDb.projects.findByIdAndUpdate;
Project.findByIdAndDelete = mockDb.projects.findByIdAndDelete;
Project.prototype.save = mockProject.save;
Project.prototype.populate = mockProject.populate;

User.create = mockDb.users.create;
User.findOne = mockDb.users.findOne;

module.exports = mockDb;