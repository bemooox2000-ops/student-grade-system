import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { FiFolder, FiCalendar, FiTag } from 'react-icons/fi';

const ProjectForm = ({ isOpen, onClose, project, onSubmit }) => {
  const initialFormData = {
    name: '',
    description: '',
    category: '',
    deadline: '',
  };

  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        description: project.description || '',
        category: project.category || '',
        deadline: project.deadline || '',
      });
    } else {
      setFormData(initialFormData);
    }
  }, [project]);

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

  const categories = ['تطوير', 'تصميم', 'تسويق', 'إدارة'];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={project ? 'تعديل المشروع' : 'مشروع جديد'}
    >
      <form onSubmit={handleSubmit} className="project-form">
        <div className="form-group">
          <label className="form-label" htmlFor="name">اسم المشروع*</label>
          <input
            type="text"
            id="name"
            name="name"
            className="form-input"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="أدخل اسم المشروع"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="description">وصف المشروع</label>
          <textarea
            id="description"
            name="description"
            className="form-textarea"
            value={formData.description}
            onChange={handleChange}
            placeholder="اكتب وصفاً تفصيلياً للمشروع"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="category">التصنيف*</label>
            <select
              id="category"
              name="category"
              className="form-select"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">اختر التصنيف</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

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
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-cancel" onClick={onClose}>
            إلغاء
          </button>
          <button type="submit" className="btn btn-primary">
            {project ? 'حفظ التغييرات' : 'إنشاء المشروع'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProjectForm;