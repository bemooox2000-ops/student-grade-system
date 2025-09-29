import React, { useState, useEffect } from 'react';
import { FiUserPlus, FiMail, FiSearch, FiMoreVertical, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { motion } from 'framer-motion';
import Modal from '../components/Modal';
import { useAppContext } from '../context/AppContext';
import '../styles/Team.css';

const Team = () => {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [teamMembers, setTeamMembers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);

  useEffect(() => {
    // في التطبيق الحقيقي، سيتم جلب البيانات من API
    setTeamMembers([
      {
        id: 1,
        name: 'أحمد محمد',
        email: 'ahmed@example.com',
        role: 'مدير المشروع',
        avatar: 'AM',
        activeTasks: 8,
        completedTasks: 24,
        status: 'online',
      },
      {
        id: 2,
        name: 'سارة أحمد',
        email: 'sara@example.com',
        role: 'مطور واجهة أمامية',
        avatar: 'SA',
        activeTasks: 5,
        completedTasks: 18,
        status: 'offline',
      },
      {
        id: 3,
        name: 'محمد علي',
        email: 'mohamed@example.com',
        role: 'مصمم واجهة المستخدم',
        avatar: 'MA',
        activeTasks: 6,
        completedTasks: 15,
        status: 'online',
      },
    ]);
  }, []);

  const filteredMembers = teamMembers.filter(member =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const InviteMemberForm = () => {
    const [formData, setFormData] = useState({
      email: '',
      role: '',
      message: '',
    });

    const handleChange = (e) => {
      setFormData(prev => ({
        ...prev,
        [e.target.name]: e.target.value
      }));
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      // في التطبيق الحقيقي، سيتم إرسال الدعوة عبر API
      console.log('Invitation sent:', formData);
      setShowInviteModal(false);
    };

    return (
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">البريد الإلكتروني*</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="form-input"
            placeholder="أدخل البريد الإلكتروني"
          />
        </div>

        <div className="form-group">
          <label htmlFor="role">الدور الوظيفي</label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="form-select"
          >
            <option value="">اختر الدور</option>
            <option value="مدير مشروع">مدير مشروع</option>
            <option value="مطور">مطور</option>
            <option value="مصمم">مصمم</option>
            <option value="محلل">محلل</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="message">رسالة الدعوة</label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            className="form-textarea"
            placeholder="اكتب رسالة شخصية للدعوة"
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-cancel" onClick={() => setShowInviteModal(false)}>
            إلغاء
          </button>
          <button type="submit" className="btn btn-primary">
            إرسال الدعوة
          </button>
        </div>
      </form>
    );
  };

  const TeamMemberCard = ({ member }) => (
    <motion.div
      className="team-member-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="member-header">
        <div className="member-info">
          <div className={`member-avatar ${member.status}`}>{member.avatar}</div>
          <div className="member-details">
            <h3>{member.name}</h3>
            <p className="member-role">{member.role}</p>
          </div>
        </div>
        <div className="member-actions">
          <button className="action-btn">
            <FiEdit2 />
          </button>
          <button className="action-btn">
            <FiMoreVertical />
          </button>
        </div>
      </div>

      <div className="member-contact">
        <FiMail />
        <span>{member.email}</span>
      </div>

      <div className="member-stats">
        <div className="stat">
          <span className="stat-label">المهام النشطة</span>
          <span className="stat-value">{member.activeTasks}</span>
        </div>
        <div className="stat">
          <span className="stat-label">المهام المكتملة</span>
          <span className="stat-value">{member.completedTasks}</span>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="team-page">
      <div className="team-header">
        <div>
          <h2>أعضاء الفريق</h2>
          <p>إدارة وتنظيم فريق العمل</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowInviteModal(true)}>
          <FiUserPlus />
          <span>دعوة عضو جديد</span>
        </button>
      </div>

      <div className="team-search">
        <div className="search-input">
          <FiSearch />
          <input
            type="text"
            placeholder="البحث عن أعضاء الفريق..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="team-members-grid">
        {filteredMembers.map(member => (
          <TeamMemberCard key={member.id} member={member} />
        ))}
      </div>

      <Modal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        title="دعوة عضو جديد"
      >
        <InviteMemberForm />
      </Modal>
    </div>
  );
};

export default Team;