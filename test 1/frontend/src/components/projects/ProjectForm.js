import React, { useState, useEffect } from 'react';
import { FiCalendar } from 'react-icons/fi';
import { useAppContext } from '../../context/AppContext';

const ProjectForm = ({ onSubmit, initialData }) => {
  const { state } = useAppContext();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'جديد',
    teamMembers: [],
    ...initialData,
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Convert dates to YYYY-MM-DD format for date inputs
  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        startDate: initialData.startDate ? new Date(initialData.startDate).toISOString().split('T')[0] : '',
        endDate: initialData.endDate ? new Date(initialData.endDate).toISOString().split('T')[0] : '',
      }));
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleTeamMemberChange = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    setFormData(prev => ({
      ...prev,
      teamMembers: selectedOptions,
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title) {
      newErrors.title = 'عنوان المشروع مطلوب';
    }
    if (!formData.startDate) {
      newErrors.startDate = 'تاريخ البدء مطلوب';
    }
    if (!formData.endDate) {
      newErrors.endDate = 'تاريخ الانتهاء مطلوب';
    }
    if (formData.startDate && formData.endDate && new Date(formData.startDate) > new Date(formData.endDate)) {
      newErrors.endDate = 'يجب أن يكون تاريخ الانتهاء بعد تاريخ البدء';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Form submission error:', error);
      setErrors(prev => ({
        ...prev,
        submit: 'حدث خطأ أثناء حفظ المشروع',
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="project-form">
      <div className="form-group">
        <label htmlFor="title">عنوان المشروع*</label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className={`form-input ${errors.title ? 'error' : ''}`}
          placeholder="أدخل عنوان المشروع"
          disabled={isLoading}
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="description">وصف المشروع</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="form-textarea"
          placeholder="أدخل وصف المشروع"
          disabled={isLoading}
        />
      </div>

      <div className="form-group">
        <label htmlFor="status">حالة المشروع</label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="form-select"
          disabled={isLoading}
        >
          <option value="جديد">جديد</option>
          <option value="قيد التنفيذ">قيد التنفيذ</option>
          <option value="مكتمل">مكتمل</option>
          <option value="ملغي">ملغي</option>
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="startDate">تاريخ البدء*</label>
          <div className="date-input-wrapper">
            <FiCalendar />
            <input
              type="date"
              id="startDate"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className={`form-input ${errors.startDate ? 'error' : ''}`}
              disabled={isLoading}
            />
          </div>
          {errors.startDate && <span className="form-error">{errors.startDate}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="endDate">تاريخ الانتهاء*</label>
          <div className="date-input-wrapper">
            <FiCalendar />
            <input
              type="date"
              id="endDate"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className={`form-input ${errors.endDate ? 'error' : ''}`}
              disabled={isLoading}
            />
          </div>
          {errors.endDate && <span className="form-error">{errors.endDate}</span>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="teamMembers">أعضاء الفريق</label>
        <select
          id="teamMembers"
          name="teamMembers"
          multiple
          value={formData.teamMembers}
          onChange={handleTeamMemberChange}
          className="form-select"
          disabled={isLoading}
        >
          {state.team.map(member => (
            <option key={member._id} value={member._id}>
              {member.name}
            </option>
          ))}
        </select>
      </div>

      {errors.submit && <div className="form-error">{errors.submit}</div>}

      <div className="form-actions">
        <button
          type="submit"
          className="submit-button"
          disabled={isLoading}
        >
          {isLoading ? 'جاري الحفظ...' : initialData ? 'تحديث المشروع' : 'إنشاء المشروع'}
        </button>
      </div>
    </form>
  );
};

export default ProjectForm;