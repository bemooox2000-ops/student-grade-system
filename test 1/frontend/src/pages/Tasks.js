import React, { useState, useEffect } from 'react';
import { FiPlus, FiFilter, FiCalendar, FiClock, FiFlag, FiFolder } from 'react-icons/fi';
import { motion } from 'framer-motion';
import TaskForm from '../components/TaskForm';
import '../styles/Tasks.css';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [selectedProject, setSelectedProject] = useState('all');

  useEffect(() => {
    // Mock data - في التطبيق الحقيقي سيتم جلب البيانات من API
    setTasks([
      {
        id: 1,
        title: 'تصميم صفحة تسجيل الدخول',
        description: 'إنشاء واجهة مستخدم جذابة لصفحة تسجيل الدخول',
        project: 'مشروع تطبيق ويب',
        priority: 'high',
        deadline: '2024-01-25',
        status: 'in-progress',
        assignedTo: 'أحمد',
      },
      {
        id: 2,
        title: 'تطوير نظام المصادقة',
        description: 'تنفيذ نظام مصادقة آمن باستخدام JWT',
        project: 'مشروع تطبيق ويب',
        priority: 'high',
        deadline: '2024-01-28',
        status: 'not-started',
        assignedTo: 'محمد',
      },
      {
        id: 3,
        title: 'تصميم الرسوم البيانية',
        description: 'إنشاء رسوم بيانية تفاعلية للوحة التحكم',
        project: 'تصميم واجهة المستخدم',
        priority: 'medium',
        deadline: '2024-01-30',
        status: 'completed',
        assignedTo: 'سارة',
      },
    ]);
  }, []);

  const priorities = ['الكل', 'عالي', 'متوسط', 'منخفض'];
  const projects = ['الكل', 'مشروع تطبيق ويب', 'تصميم واجهة المستخدم'];

  const filteredTasks = tasks.filter(task => {
    const priorityMatch = selectedPriority === 'الكل' || 
      (selectedPriority === 'عالي' && task.priority === 'high') ||
      (selectedPriority === 'متوسط' && task.priority === 'medium') ||
      (selectedPriority === 'منخفض' && task.priority === 'low');
    
    const projectMatch = selectedProject === 'الكل' || task.project === selectedProject;
    
    return priorityMatch && projectMatch;
  });

  const handleNewTask = () => {
    setShowNewTaskModal(true);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'high-priority';
      case 'medium': return 'medium-priority';
      case 'low': return 'low-priority';
      default: return '';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'status-completed';
      case 'in-progress': return 'status-in-progress';
      case 'not-started': return 'status-not-started';
      default: return '';
    }
  };

  const TaskCard = ({ task }) => (
    <motion.div
      className="task-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="task-header">
        <div className="task-title-section">
          <h3>{task.title}</h3>
          <span className={`priority-badge ${getPriorityColor(task.priority)}`}>
            {task.priority === 'high' ? 'عالي' : task.priority === 'medium' ? 'متوسط' : 'منخفض'}
          </span>
        </div>
        <div className="task-checkbox">
          <input
            type="checkbox"
            checked={task.status === 'completed'}
            onChange={() => {/* سيتم إضافة وظيفة تحديث الحالة */}}
          />
        </div>
      </div>

      <p className="task-description">{task.description}</p>

      <div className="task-meta">
        <div className="meta-item">
          <FiFolder />
          <span>{task.project}</span>
        </div>
        <div className="meta-item">
          <FiCalendar />
          <span>{task.deadline}</span>
        </div>
      </div>

      <div className="task-footer">
        <div className="assigned-to">
          <div className="avatar">{task.assignedTo[0]}</div>
          <span>{task.assignedTo}</span>
        </div>
        <span className={`status-badge ${getStatusColor(task.status)}`}>
          {task.status === 'completed' ? 'مكتمل' : 
           task.status === 'in-progress' ? 'قيد التنفيذ' : 
           'لم يبدأ'}
        </span>
      </div>
    </motion.div>
  );

  return (
    <div className="tasks-page">
      <div className="tasks-header">
        <div className="header-content">
          <div>
            <h2>المهام</h2>
            <p>إدارة وتتبع مهامك اليومية</p>
          </div>
          <button className="btn btn-primary" onClick={handleNewTask}>
            <FiPlus />
            <span>مهمة جديدة</span>
          </button>
        </div>

        <div className="filters">
          <div className="filter-section">
            <div className="filter-icon">
              <FiFlag />
              <span>الأولوية:</span>
            </div>
            <div className="filter-options">
              {priorities.map((priority) => (
                <button
                  key={priority}
                  className={`filter-btn ${selectedPriority === priority ? 'active' : ''}`}
                  onClick={() => setSelectedPriority(priority)}
                >
                  {priority}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <div className="filter-icon">
              <FiFolder />
              <span>المشروع:</span>
            </div>
            <div className="filter-options">
              {projects.map((project) => (
                <button
                  key={project}
                  className={`filter-btn ${selectedProject === project ? 'active' : ''}`}
                  onClick={() => setSelectedProject(project)}
                >
                  {project}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="tasks-grid">
        {filteredTasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>

      <TaskForm
        isOpen={showNewTaskModal}
        onClose={() => setShowNewTaskModal(false)}
        onSubmit={(formData) => {
          // في التطبيق الحقيقي سيتم إرسال البيانات إلى API
          console.log('New Task:', formData);
          setShowNewTaskModal(false);
        }}
      />
    </div>
  );
};

export default Tasks;