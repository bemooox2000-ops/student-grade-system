import React, { useState, useEffect } from 'react';
import { FiFolder, FiCheckSquare, FiClock, FiAlertCircle } from 'react-icons/fi';
import { motion } from 'framer-motion';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    overdueTasks: 0,
  });

  const [recentProjects, setRecentProjects] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);

  useEffect(() => {
    // Mock data - في التطبيق الحقيقي سيتم جلب البيانات من API
    setStats({
      totalProjects: 5,
      totalTasks: 23,
      completedTasks: 15,
      overdueTasks: 3,
    });

    setRecentProjects([
      { id: 1, name: 'مشروع تطبيق ويب', progress: 75, deadline: '2024-02-15' },
      { id: 2, name: 'تطوير نظام إدارة', progress: 45, deadline: '2024-03-01' },
      { id: 3, name: 'تصميم واجهة المستخدم', progress: 90, deadline: '2024-01-30' },
    ]);

    setRecentTasks([
      { id: 1, title: 'إنشاء صفحة تسجيل الدخول', project: 'مشروع تطبيق ويب', priority: 'high', deadline: '2024-01-25' },
      { id: 2, title: 'تصميم قاعدة البيانات', project: 'تطوير نظام إدارة', priority: 'medium', deadline: '2024-02-01' },
      { id: 3, title: 'اختبار الواجهة الأمامية', project: 'مشروع تطبيق ويب', priority: 'low', deadline: '2024-02-10' },
    ]);
  }, []);

  const StatCard = ({ icon: Icon, title, value, color }) => (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className={`stat-icon ${color}`}>
        <Icon />
      </div>
      <div className="stat-content">
        <h3 className="stat-title">{title}</h3>
        <p className="stat-value">{value}</p>
      </div>
    </motion.div>
  );

  const ProjectCard = ({ project }) => (
    <motion.div
      className="project-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h4>{project.name}</h4>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${project.progress}%` }}
        ></div>
      </div>
      <div className="project-meta">
        <span className="progress-text">{project.progress}% مكتمل</span>
        <span className="deadline">النهاية: {project.deadline}</span>
      </div>
    </motion.div>
  );

  const TaskCard = ({ task }) => {
    const getPriorityColor = (priority) => {
      switch (priority) {
        case 'high': return 'bg-red-100 text-red-800';
        case 'medium': return 'bg-yellow-100 text-yellow-800';
        case 'low': return 'bg-green-100 text-green-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    };

    return (
      <motion.div
        className="task-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h4>{task.title}</h4>
        <div className="task-meta">
          <span className="project-name">{task.project}</span>
          <span className={`priority-badge ${getPriorityColor(task.priority)}`}>
            {task.priority === 'high' ? 'عالي' : task.priority === 'medium' ? 'متوسط' : 'منخفض'}
          </span>
        </div>
        <div className="task-deadline">
          <FiClock />
          <span>{task.deadline}</span>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>لوحة التحكم</h2>
        <p>مرحباً بك! إليك نظرة عامة على مشاريعك ومهامك</p>
      </div>

      <div className="stats-grid grid grid-4">
        <StatCard
          icon={FiFolder}
          title="المشاريع الإجمالية"
          value={stats.totalProjects}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={FiCheckSquare}
          title="المهام الإجمالية"
          value={stats.totalTasks}
          color="bg-green-100 text-green-600"
        />
        <StatCard
          icon={FiClock}
          title="المهام المكتملة"
          value={stats.completedTasks}
          color="bg-purple-100 text-purple-600"
        />
        <StatCard
          icon={FiAlertCircle}
          title="المهام المتأخرة"
          value={stats.overdueTasks}
          color="bg-red-100 text-red-600"
        />
      </div>

      <div className="dashboard-content grid grid-2">
        <div className="recent-projects">
          <h3>المشاريع الأخيرة</h3>
          <div className="projects-list">
            {recentProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>

        <div className="recent-tasks">
          <h3>المهام الأخيرة</h3>
          <div className="tasks-list">
            {recentTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;