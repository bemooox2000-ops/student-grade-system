import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { FiCalendar, FiClock, FiFlag, FiUser } from 'react-icons/fi';

const TaskForm = ({ isOpen, onClose, task, onSubmit }) => {
  const initialFormData = {
    title: '',
    description: '',
    project: '',
    priority: 'medium',
    deadline: '',
    assignedTo: '',
  };

  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        project: task.project || '',
        priority: task.priority || 'medium',
        deadline: task.deadline || '',
        assignedTo: task.assignedTo || '',
      });
    } else {
      setFormData(initialFormData);
    }
  }, [task]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  const projects = ['مشروع تطبيق ويب', 'تصميم واجهة المستخدم', 'تطوير نظام إدارة'];
  const priorities = [
    { value: 'high', label: 'عالي' },
    { value: 'medium', label: 'متوسط' },
    { value: 'low', label: 'منخفض' }
  ];
  const users = ['أحمد', 'محمد', 'سارة', 'فاطمة'];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={task ? 'تعديل المهمة' : 'مهمة جديدة'}
    >
      <form onSubmit={handleSubmit} className="task-form">
        <div className="form-group">
          <label className="form-label" htmlFor="title">عنوان المهمة*</label>
          <input
            type="text"
            id="title"
            name="title"
            className="form-input"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="أدخل عنوان المهمة"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="description">الوصف</label>
          <textarea
            id="description"
            name="description"
            className="form-textarea"
            value={formData.description}
            onChange={handleChange}
            placeholder="اكتب وصفاً تفصيلياً للمهمة"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="project">المشروع*</label>
            <select
              id="project"
              name="project"
              className="form-select"
              value={formData.project}
              onChange={handleChange}
              required
            >
              <option value="">اختر المشروع</option>
              {projects.map(project => (
                <option key={project} value={project}>{project}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="priority">الأولوية</label>
            <select
              id="priority"
              name="priority"
              className="form-select"
              value={formData.priority}
              onChange={handleChange}
            >
              {priorities.map(priority => (
                <option key={priority.value} value={priority.value}>
                  {priority.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="deadline">الموعد النهائي</label>
            <input
              type="date"
              id="deadline"
              name="deadline"
              className="form-input"
              value={formData.deadline}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="assignedTo">تعيين إلى</label>
            <select
              id="assignedTo"
              name="assignedTo"
              className="form-select"
              value={formData.assignedTo}
              onChange={handleChange}
            >
              <option value="">اختر شخصاً</option>
              {users.map(user => (
                <option key={user} value={user}>{user}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-cancel" onClick={onClose}>
            إلغاء
          </button>
          <button type="submit" className="btn btn-primary">
            {task ? 'حفظ التغييرات' : 'إضافة المهمة'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskForm;