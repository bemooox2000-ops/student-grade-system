import ApiService from './ApiService';

class ProjectService {
  static async getAllProjects() {
    const response = await ApiService.get('/projects');
    return response.data.projects;
  }

  static async getProjectById(projectId) {
    const response = await ApiService.get(`/projects/${projectId}`);
    return response.data.project;
  }

  static async createProject(projectData) {
    const response = await ApiService.post('/projects', projectData);
    return response.data.project;
  }

  static async updateProject(projectId, projectData) {
    const response = await ApiService.put(`/projects/${projectId}`, projectData);
    return response.data.project;
  }

  static async deleteProject(projectId) {
    const response = await ApiService.delete(`/projects/${projectId}`);
    return response.data;
  }

  static async addTeamMember(projectId, userId) {
    const response = await ApiService.post(`/projects/${projectId}/team`, { userId });
    return response.data.project;
  }

  static async removeTeamMember(projectId, userId) {
    const response = await ApiService.delete(`/projects/${projectId}/team/${userId}`);
    return response.data.project;
  }

  static async getProjectTasks(projectId) {
    const response = await ApiService.get(`/projects/${projectId}/tasks`);
    return response.data.tasks;
  }

  static async getProjectStats(projectId) {
    const response = await ApiService.get(`/projects/${projectId}/stats`);
    return response.data.stats;
  }
}

export default ProjectService;