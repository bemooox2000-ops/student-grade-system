import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import AuthService from '../services/AuthService';
import toast from 'react-hot-toast';

const Settings = () => {
  const { state, dispatch } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: state.user?.name || '',
    email: state.user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (formData.newPassword) {
      if (!formData.currentPassword) {
        toast.error('يجب إدخال كلمة المرور الحالية');
        return false;
      }
      if (formData.newPassword.length < 6) {
        toast.error('كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل');
        return false;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        toast.error('كلمات المرور غير متطابقة');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const updates = {
        name: formData.name.trim()
      };

      if (formData.newPassword) {
        updates.currentPassword = formData.currentPassword;
        updates.newPassword = formData.newPassword;
      }

      const updatedUser = await AuthService.updateProfile(updates);

      dispatch({
        type: 'SET_USER',
        payload: updatedUser
      });

      toast.success('تم تحديث الإعدادات بنجاح');
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      toast.error(error.message || 'حدث خطأ أثناء تحديث الإعدادات');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-page">
      <h1>الإعدادات</h1>
      <form onSubmit={handleSubmit} className="settings-form">
        <div className="form-group">
          <label htmlFor="name">الاسم</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">البريد الإلكتروني</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            disabled
          />
        </div>

        <div className="form-group">
          <label htmlFor="currentPassword">كلمة المرور الحالية</label>
          <input
            type="password"
            id="currentPassword"
            name="currentPassword"
            value={formData.currentPassword}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="newPassword">كلمة المرور الجديدة</label>
          <input
            type="password"
            id="newPassword"
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">تأكيد كلمة المرور الجديدة</label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </button>
      </form>
    </div>
  );
};

export default Settings;