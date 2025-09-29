import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiFilter } from 'react-icons/fi';
import { motion } from 'framer-motion';
import ProjectForm from '../components/ProjectForm';
import '../styles/Projects.css';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    // Mock data - في التطبيق الحقيقي سيتم جلب البيانات من API
    setProjects([
      {
        id: 1,
        name: 'مشروع تطبيق ويب',
        description: 'تطوير تطبيق ويب متكامل لإدارة المهام',
        category: 'تطوير',
        progress: 75,
        deadline: '2024-02-15',
        tasks: 12,
        completedTasks: 9,
      },
      {
        id: 2,
        name: 'تصميم واجهة المستخدم',
        description: 'تصميم واجهة مستخدم حديثة وسهلة الاستخدام',
        category: 'تصميم',
        progress: 90,
        deadline: '2024-01-30',
        tasks: 8,
        completedTasks: 7,
      },
      // يمكن إضافة المزيد من المشاريع هنا
    ]);
  }, []);

  const categories = ['الكل', 'تطوير', 'تصميم', 'تسويق', 'إدارة'];

  const filteredProjects = selectedCategory === 'الكل'
    ? projects
    : projects.filter(project => project.category === selectedCategory);

  const handleNewProject = () => {
    setShowNewProjectModal(true);
  };

  const ProjectCard = ({ project }) => (
    <motion.div
      className="project-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="project-header">
        <h3>{project.name}</h3>
        <div className="project-actions">
          <button className="icon-button">
            <FiEdit2 />
          </button>
          <button className="icon-button danger">
            <FiTrash2 />
          </button>
        </div>
      </div>

      <p className="project-description">{project.description}</p>

      <div className="project-meta">
        <span className="category-badge">{project.category}</span>
        <span className="deadline">الموعد النهائي: {project.deadline}</span>
      </div>

      <div className="progress-section">
        <div className="progress-info">
          <span>التقدم</span>
          <span>{project.progress}%</span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${project.progress}%` }}
          ></div>
        </div>
      </div>

      <div className="tasks-info">
        <span>المهام: {project.completedTasks}/{project.tasks}</span>
      </div>
    </motion.div>
  );

  return (
    <div className="projects-page">
      <div className="projects-header">
        <div className="header-content">
          <div>
            <h2>المشاريع</h2>
            <p>إدارة وتتبع جميع مشاريعك في مكان واحد</p>
          </div>
          <button className="btn btn-primary" onClick={handleNewProject}>
            <FiPlus />
            <span>مشروع جديد</span>
          </button>
        </div>

        <div className="filters">
          <div className="filter-icon">
            <FiFilter />
            <span>تصفية حسب:</span>
          </div>
          <div className="categories">
            {categories.map((category) => (
              <button
                key={category}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="projects-grid">
        {filteredProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      <ProjectForm
        isOpen={showNewProjectModal}
        onClose={() => setShowNewProjectModal(false)}
        onSubmit={(formData) => {
          // في التطبيق الحقيقي سيتم إرسال البيانات إلى API
          console.log('New Project:', formData);
          setShowNewProjectModal(false);
        }}
      />
    </div>
  );
};

export default Projects;