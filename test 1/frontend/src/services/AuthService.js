import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class AuthService {
  static async login(email, password) {
    const response = await fetch(`${API_URL}/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'حدث خطأ أثناء تسجيل الدخول');
    }

    this.setToken(data.data.token);
    return data.data;
  }

  static async register(name, email, password) {
    const response = await fetch(`${API_URL}/users/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'حدث خطأ أثناء التسجيل');
    }

    this.setToken(data.data.token);
    return data.data;
  }

  static async getCurrentUser() {
    const token = this.getToken();
    if (!token) return null;

    const response = await fetch(`${API_URL}/users/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();
    if (!response.ok) {
      this.removeToken();
      throw new Error(data.message || 'حدث خطأ أثناء جلب بيانات المستخدم');
    }

    return data.data.user;
  }

  static async updateProfile(updates) {
    try {
      const token = this.getToken();
      const response = await fetch(`${API_URL}/users/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'حدث خطأ أثناء تحديث الملف الشخصي');
      }

      if (data.status === 'success') {
        toast.success(data.message);
      }

      return data.data.user;
    } catch (error) {
      console.error('Update profile error:', error);
      throw new Error(error.message || 'حدث خطأ أثناء تحديث الملف الشخصي');
    }
  }

  static async updateStatus(status) {
    const token = this.getToken();
    const response = await fetch(`${API_URL}/users/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'حدث خطأ أثناء تحديث الحالة');
    }

    return data.data.status;
  }

  static logout() {
    this.removeToken();
  }

  static setToken(token) {
    localStorage.setItem('token', token);
  }

  static getToken() {
    return localStorage.getItem('token');
  }

  static removeToken() {
    localStorage.removeItem('token');
  }

  static isAuthenticated() {
    return !!this.getToken();
  }
}

export default AuthService;