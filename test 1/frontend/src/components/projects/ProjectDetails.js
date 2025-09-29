import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiCalendar, FiUsers, FiCheckSquare, FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import ProjectService from '../../services/ProjectService';
import { useAppContext } from '../../context/AppContext';
import Modal from '../Modal';
import ProjectForm from './ProjectForm';

const ProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { state } = useAppContext();
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadProjectDetails();
  }, [projectId]);

  const loadProjectDetails = async () => {
    try {
      const [projectData, projectStats] = await Promise.all([
        ProjectService.getProjectById(projectId),
        ProjectService.getProjectStats(projectId)
      ]);
      setProject(projectData);
      setStats(projectStats);
    } catch (error) {
      toast.error('فشل في تحميل تفاصيل المشروع');
      navigate('/projects');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditProject = async (projectData) => {
    try {
      const updatedProject = await ProjectService.updateProject(projectId, projectData);
      setProject(updatedProject);
      setShowEditModal(false);
      toast.success('تم تحديث المشروع بنجاح');
    } catch (error) {
      toast.error('فشل في تحديث المشروع');
    }
  };

  const handleDeleteProject = async () => {
    if (window.confirm('هل أنت متأكد من حذف هذا المشروع؟')) {
      try {
        await ProjectService.deleteProject(projectId);
        toast.success('تم حذف المشروع بنجاح');
        navigate('/projects');
      } catch (error) {
        toast.error('فشل في حذف المشروع');
      }
    }
  };

  if (isLoading) {
    return <div className="loading">جاري تحميل تفاصيل المشروع...</div>;
  }

  if (!project) {
    return <div className="error">المشروع غير موجود</div>;
  }

  return (
    <div className="project-details">
      <div className="project-details-header">
        <div className="header-content">
          <h1>{project.title}</h1>
          <span className={`project-status status-${project.status.toLowerCase()}`}>
            {project.status}
          </span>
        </div>
        <div className="header-actions">
          <button
            className="action-button"
            onClick={() => setShowEditModal(true)}
            aria-label="تعديل المشروع"
          >
            <FiEdit2 />
            <span>تعديل</span>
          </button>
          <button
            className="action-button danger"
            onClick={handleDeleteProject}
            aria-label="حذف المشروع"
          >
            <FiTrash2 />
            <span>حذف</span>
          </button>
        </div>
      </div>

      <div className="project-info-grid">
        <div className="info-card">
          <div className="info-header">
            <FiCalendar />
            <h3>التواريخ</h3>
          </div>
          <div className="info-content">
            <p>
              <strong>تاريخ البدء:</strong>{' '}
              {new Date(project.startDate).toLocaleDateString('ar-SA')}
            </p>
            <p>
              <strong>تاريخ الانتهاء:</strong>{' '}
              {new Date(project.endDate).toLocaleDateString('ar-SA')}
            </p>
          </div>
        </div>

        <div className="info-card">
          <div className="info-header">
            <FiCheckSquare />
            <h3>تقدم المشروع</h3>
          </div>
          <div className="info-content">
            <div className="progress-stats">
              <div className="stat">
                <span className="stat-value">{stats?.completedTasks || 0}</span>
                <span className="stat-label">المهام المكتملة</span>
              </div>
              <div className="stat">
                <span className="stat-value">{stats?.totalTasks || 0}</span>
                <span className="stat-label">إجمالي المهام</span>
              </div>
              <div className="stat">
                <span className="stat-value">
                  {stats?.completionPercentage || 0}%
                </span>
                <span className="stat-label">نسبة الإنجاز</span>
              </div>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${stats?.completionPercentage || 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="info-card">
          <div className="info-header">
            <FiUsers />
            <h3>فريق العمل</h3>
          </div>
          <div className="info-content">
            <div className="team-list">
              {project.teamMembers.map(member => (
                <div key={member._id} className="team-member">
                  <div className="member-avatar">
                    {member.name.charAt(0)}
                  </div>
                  <div className="member-info">
                    <span className="member-name">{member.name}</span>
                    <span className="member-role">{member.role}</span>
                  </div>
                </div>
              ))}
              <button className="add-member-button">
                <FiPlus />
                <span>إضافة عضو</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="project-description-card">
        <h3>وصف المشروع</h3>
        <p>{project.description || 'لا يوجد وصف للمشروع'}</p>
      </div>

      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="تعديل المشروع"
      >
        <ProjectForm
          onSubmit={handleEditProject}
          initialData={project}
        />
      </Modal>
    </div>
  );
};

export default ProjectDetails;