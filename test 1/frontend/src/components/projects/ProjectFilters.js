import React from 'react';
import { FiSearch, FiFilter } from 'react-icons/fi';

const ProjectFilters = ({ filters, onFilterChange }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onFilterChange({
      ...filters,
      [name]: value,
    });
  };

  return (
    <div className="project-filters">
      <div className="search-bar">
        <FiSearch />
        <input
          type="text"
          name="search"
          value={filters.search}
          onChange={handleChange}
          placeholder="البحث في المشاريع..."
          className="search-input"
        />
      </div>

      <div className="filters-group">
        <div className="filter-item">
          <label htmlFor="status">الحالة</label>
          <select
            id="status"
            name="status"
            value={filters.status}
            onChange={handleChange}
            className="filter-select"
          >
            <option value="">جميع الحالات</option>
            <option value="جديد">جديد</option>
            <option value="قيد التنفيذ">قيد التنفيذ</option>
            <option value="مكتمل">مكتمل</option>
            <option value="ملغي">ملغي</option>
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="sortBy">الترتيب حسب</label>
          <select
            id="sortBy"
            name="sortBy"
            value={filters.sortBy}
            onChange={handleChange}
            className="filter-select"
          >
            <option value="newest">الأحدث</option>
            <option value="oldest">الأقدم</option>
            <option value="name">الاسم</option>
            <option value="dueDate">تاريخ الاستحقاق</option>
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="teamMember">عضو الفريق</label>
          <select
            id="teamMember"
            name="teamMember"
            value={filters.teamMember}
            onChange={handleChange}
            className="filter-select"
          >
            <option value="">جميع الأعضاء</option>
            {filters.teamMembers?.map(member => (
              <option key={member._id} value={member._id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        className="clear-filters"
        onClick={() => onFilterChange({
          search: '',
          status: '',
          sortBy: 'newest',
          teamMember: '',
        })}
      >
        <FiFilter />
        إعادة تعيين التصفية
      </button>
    </div>
  );
};

export default ProjectFilters;