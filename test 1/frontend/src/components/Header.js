import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiHome, FiFolder, FiCheckSquare, FiBarChart2, FiSettings, FiBell, FiUsers } from 'react-icons/fi';
import NotificationPanel from './NotificationPanel';

const Header = () => {
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);

  const navItems = [
    { path: '/', icon: FiHome, label: 'الرئيسية' },
    { path: '/projects', icon: FiFolder, label: 'المشاريع' },
    { path: '/tasks', icon: FiCheckSquare, label: 'المهام' },
    { path: '/analytics', icon: FiBarChart2, label: 'التحليلات' },
    { path: '/team', icon: FiUsers, label: 'الفريق' },
    { path: '/settings', icon: FiSettings, label: 'الإعدادات' },
  ];

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo">
            <h1>نظام إدارة المشاريع</h1>
          </div>
          <nav className="nav">
            <ul>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`nav-link ${isActive ? 'active' : ''}`}
                    >
                      <Icon className="nav-icon" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="notifications-trigger">
            <button
              className="notification-btn"
              onClick={() => setShowNotifications(true)}
            >
              <FiBell />
              <span className="notification-badge">3</span>
            </button>
          </div>
        </div>
      </div>
      <NotificationPanel
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </header>
  );
};

export default Header;