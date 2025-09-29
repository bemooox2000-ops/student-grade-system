import React, { useState } from 'react';
import { FiSend, FiTrash2, FiEdit2 } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/Comments.css';

const Comments = ({ taskId }) => {
  const [comments, setComments] = useState([
    {
      id: 1,
      author: 'أحمد محمد',
      avatar: 'AM',
      content: 'تم تحديث تصميم واجهة المستخدم وفقاً للمتطلبات الجديدة.',
      timestamp: '2024-01-20T10:30:00',
      isEditing: false,
    },
    {
      id: 2,
      author: 'سارة أحمد',
      avatar: 'SA',
      content: 'يرجى مراجعة التغييرات وإبداء الملاحظات.',
      timestamp: '2024-01-20T11:15:00',
      isEditing: false,
    },
  ]);

  const [newComment, setNewComment] = useState('');
  const [editingComment, setEditingComment] = useState(null);

  const handleSubmitComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment = {
      id: comments.length + 1,
      author: 'أنت',
      avatar: 'YO',
      content: newComment,
      timestamp: new Date().toISOString(),
      isEditing: false,
    };

    setComments([...comments, comment]);
    setNewComment('');
  };

  const handleEditComment = (id) => {
    setComments(prev =>
      prev.map(comment =>
        comment.id === id
          ? { ...comment, isEditing: true }
          : comment
      )
    );
    setEditingComment(comments.find(c => c.id === id).content);
  };

  const handleSaveEdit = (id) => {
    setComments(prev =>
      prev.map(comment =>
        comment.id === id
          ? { ...comment, content: editingComment, isEditing: false }
          : comment
      )
    );
    setEditingComment(null);
  };

  const handleDeleteComment = (id) => {
    setComments(prev => prev.filter(comment => comment.id !== id));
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
    <div className="comments-section">
      <h3>التعليقات والمناقشات</h3>
      
      <div className="comments-list">
        <AnimatePresence>
          {comments.map((comment) => (
            <motion.div
              key={comment.id}
              className="comment-item"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="comment-avatar">{comment.avatar}</div>
              <div className="comment-content">
                <div className="comment-header">
                  <div>
                    <span className="author-name">{comment.author}</span>
                    <span className="comment-time">
                      {formatTimestamp(comment.timestamp)}
                    </span>
                  </div>
                  <div className="comment-actions">
                    <button className="action-btn" onClick={() => handleEditComment(comment.id)}>
                      <FiEdit2 />
                    </button>
                    <button className="action-btn delete" onClick={() => handleDeleteComment(comment.id)}>
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
                {comment.isEditing ? (
                  <div className="edit-comment">
                    <textarea
                      value={editingComment}
                      onChange={(e) => setEditingComment(e.target.value)}
                      className="form-textarea"
                    />
                    <div className="edit-actions">
                      <button
                        className="btn btn-primary"
                        onClick={() => handleSaveEdit(comment.id)}
                      >
                        حفظ
                      </button>
                      <button
                        className="btn btn-cancel"
                        onClick={() => {
                          setComments(prev =>
                            prev.map(c =>
                              c.id === comment.id
                                ? { ...c, isEditing: false }
                                : c
                            )
                          );
                          setEditingComment(null);
                        }}
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="comment-text">{comment.content}</p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <form className="comment-form" onSubmit={handleSubmitComment}>
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="اكتب تعليقاً..."
          className="form-textarea"
        />
        <button type="submit" className="btn btn-primary" disabled={!newComment.trim()}>
          <FiSend />
          <span>إرسال</span>
        </button>
      </form>
    </div>
  );
};

export default Comments;