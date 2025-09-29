const mongoose = require('mongoose');
const MockBase = require('./MockBase');
const mockProjects = new Map();

class MockProject extends MockBase {
  constructor(data = {}) {
    // Call super with empty object since we'll set properties after
    super({});

    // Set basic data properties
    this._id = this._createObjectId(data._id);
    this.title = data.title;
    this.description = data.description || '';
    this.status = data.status || 'جديد';
    this.startDate = data.startDate;
    this.endDate = data.endDate;
    this.teamMembers = (data.teamMembers || []).map(id => this._createObjectId(id));
    this.tasks = (data.tasks || []).map(task => ({
      _id: this._createObjectId(task._id),
      title: task.title || 'Mock Task',
      status: task.status || 'قيد التنفيذ'
    }));
    this.createdBy = this._createObjectId(data.createdBy);
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();

    // Define methods that should be available on instance and preserved in spread ops
    Object.defineProperties(this, {
      save: {
        enumerable: true,
        configurable: true,
        writable: true,
        value: this.save.bind(this)
      },
      populate: {
        enumerable: true,
        configurable: true,
        writable: true,
        value: this.populate.bind(this)
      },
      toObject: {
        enumerable: true,
        configurable: true,
        writable: true,
        value: this.toObject.bind(this)
      },
      toString: {
        enumerable: true,
        configurable: true,
        writable: true,
        value: this.toString.bind(this)
      }
    });
  }

  _createObjectId(value) {
    if (!value) {
      return new mongoose.Types.ObjectId();
    }
    if (value instanceof mongoose.Types.ObjectId) {
      return value;
    }
    if (typeof value === 'string' && mongoose.Types.ObjectId.isValid(value)) {
      return new mongoose.Types.ObjectId(value);
    }
    if (value.toString && typeof value.toString === 'function') {
      const str = value.toString();
      if (mongoose.Types.ObjectId.isValid(str)) {
        return new mongoose.Types.ObjectId(str);
      }
    }
    return new mongoose.Types.ObjectId();
  }

  async save() {
    this.updatedAt = new Date();
    const data = {
      _id: this._id,
      title: this.title,
      description: this.description,
      status: this.status,
      startDate: this.startDate,
      endDate: this.endDate,
      teamMembers: this.teamMembers,
      tasks: this.tasks,
      createdBy: this.createdBy,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
    mockProjects.set(this._id.toString(), data);
    return new MockProject({ ...data });
  }

  populate(field) {
    if (field === 'teamMembers') {
      this.teamMembers = (this.teamMembers || []).map(memberId => ({
        _id: this._createObjectId(memberId),
        name: 'Team Member',
        email: 'team@test.com'
      }));
    } else if (field === 'createdBy' && this.createdBy) {
      const createdById = this._createObjectId(this.createdBy);
      this.createdBy = {
        _id: createdById,
        name: 'Creator User',
        email: 'creator@test.com',
        toString: () => createdById.toString()
      };
    } else if (field === 'tasks') {
      this.tasks = (this.tasks || []).map(task => ({
        _id: this._createObjectId(task._id),
        title: task.title || 'Mock Task',
        status: task.status || 'قيد التنفيذ'
      }));
    }
    return this;
  }

  toObject() {
    const obj = {
      _id: this._id,
      title: this.title,
      description: this.description,
      status: this.status,
      startDate: this.startDate,
      endDate: this.endDate,
      teamMembers: this.teamMembers,
      tasks: this.tasks,
      createdBy: this.createdBy,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };

    // Handle ObjectIds and populated fields
    if (obj._id && typeof obj._id.toString === 'function') {
      obj._id = obj._id.toString();
    }

    if (Array.isArray(obj.teamMembers)) {
      obj.teamMembers = obj.teamMembers.map(member => {
        if (member._id && typeof member._id.toString === 'function') {
          member._id = member._id.toString();
        }
        return member;
      });
    }

    if (obj.createdBy && obj.createdBy._id && typeof obj.createdBy._id.toString === 'function') {
      obj.createdBy._id = obj.createdBy._id.toString();
    }

    return obj;
  }

  toString() {
    return this._id?.toString() || '';
  }
}

MockProject.find = () => {
  const projects = Array.from(mockProjects.values()).map(p => new MockProject(p));
  const query = {
    populate: () => query,
    exec: () => Promise.resolve(projects)
  };
  return query;
};

MockProject.findById = (id) => {
  const project = mockProjects.get(id?.toString());

  const query = {
    _fieldsToPopulate: [],
    populate(field) {
      this._fieldsToPopulate.push(field);
      return query;
    },
    async exec() {
      if (!project) {
        return null;
      }

      // Create new instance with methods properly bound
      const mockProject = new MockProject(project);

      // Apply any population
      this._fieldsToPopulate.forEach(field => {
        mockProject.populate(field);
      });

      // Make sure the save method is available and properly bound
      if (!mockProject.save || typeof mockProject.save !== 'function') {
        mockProject.save = MockProject.prototype.save.bind(mockProject);
      }

      return mockProject;
    }
  };
  return query;
};

MockProject.findByIdAndUpdate = (id, data, options = {}) => {
  const project = mockProjects.get(id?.toString());
  let mockProject = null;

  const query = {
    _fieldsToPopulate: [],
    populate(field) {
      this._fieldsToPopulate.push(field);
      return this;
    },
    async exec() {
      if (!project) {
        return null;
      }

      // Create a new project with updated data
      mockProject = new MockProject({ ...project, ...data });
      
      // If new option is true, save the updated project
      if (options.new) {
        await mockProject.save();
      }

      // Apply all populated fields
      this._fieldsToPopulate.forEach(field => {
        mockProject.populate(field);
      });

      return mockProject;
    }
  };
  return query;
};

MockProject.findByIdAndDelete = (id) => {
  const project = mockProjects.get(id?.toString());
  mockProjects.delete(id?.toString());

  const query = {
    _fieldsToPopulate: [],
    populate(field) {
      this._fieldsToPopulate.push(field);
      return query;
    },
    async exec() {
      if (!project) {
        return null;
      }

      const mockProject = new MockProject(project);

      // Apply any population
      this._fieldsToPopulate.forEach(field => {
        mockProject.populate(field);
      });

      return mockProject;
    }
  };
  return query;
};

MockProject.create = async (data) => {
  if (!data.title) {
    throw new mongoose.Error.ValidationError();
  }

  const project = new MockProject(data);
  await project.save();
  return project;
};

MockProject._reset = () => {
  mockProjects.clear();
};

module.exports = MockProject;