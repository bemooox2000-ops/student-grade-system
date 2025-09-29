import React, { useState, useEffect } from 'react';
import { FiBell, FiX, FiCalendar, FiClock, FiMessageSquare } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/Notifications.css';

const NotificationPanel = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // في التطبيق الحقيقي، سيتم جلب الإشعارات من API
    setNotifications([
      {
        id: 1,
        type: 'task_due',
        title: 'موعد تسليم مهمة قريب',
        message: 'مهمة "تصميم صفحة تسجيل الدخول" تستحق بعد يومين',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        isRead: false,
      },
      {
        id: 2,
        type: 'project_update',
        title: 'تحديث في المشروع',
        message: 'تم تحديث حالة مشروع "تطبيق ويب" إلى 75% مكتمل',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        isRead: false,
      },
      {
        id: 3,
        type: 'mention',
        title: 'تمت الإشارة إليك',
        message: 'أشار إليك محمد في تعليق على مهمة "تطوير نظام المصادقة"',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        isRead: true,
      },
    ]);
  }, []);

  const markAsRead = (id) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, isRead: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, isRead: true }))
    );
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'task_due':
        return <FiClock />;
      case 'project_update':
        return <FiCalendar />;
      case 'mention':
        return <FiMessageSquare />;
      default:
        return <FiBell />;
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 60) {
      return `منذ ${diffInMinutes} دقيقة`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `منذ ${hours} ساعة`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `منذ ${days} يوم`;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="notifications-panel"
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ type: 'tween' }}
        >
          <div className="notifications-header">
            <div className="notifications-title">
              <h3>الإشعارات</h3>
              <span className="unread-count">
                {notifications.filter(n => !n.isRead).length}
              </span>
            </div>
            <div className="notifications-actions">
              <button className="action-btn" onClick={markAllAsRead}>
                تحديد الكل كمقروء
              </button>
              <button className="close-btn" onClick={onClose}>
                <FiX />
              </button>
            </div>
          </div>

          <div className="notifications-list">
            {notifications.length === 0 ? (
              <div className="no-notifications">
                لا توجد إشعارات جديدة
              </div>
            ) : (
              notifications.map(notification => (
                <motion.div
                  key={notification.id}
                  className={`notification-item ${notification.isRead ? 'read' : ''}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="notification-icon">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="notification-content">
                    <h4>{notification.title}</h4>
                    <p>{notification.message}</p>
                    <span className="notification-time">
                      {formatTimestamp(notification.timestamp)}
                    </span>
                  </div>
                  {!notification.isRead && (
                    <div className="unread-marker"></div>
                  )}
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NotificationPanel;