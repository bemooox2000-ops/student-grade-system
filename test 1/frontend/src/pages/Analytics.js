import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { FiCalendar, FiTrendingUp, FiCheckCircle, FiClock } from 'react-icons/fi';
import { motion } from 'framer-motion';
import '../styles/Analytics.css';

// تسجيل مكونات Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('week');
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    ongoingProjects: 0,
    overdueItems: 0,
  });

  // بيانات تجريبية - في التطبيق الحقيقي ستأتي من API
  const mockData = {
    weeklyProgress: {
      labels: ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
      datasets: [
        {
          label: 'المهام المكتملة',
          data: [5, 8, 6, 9, 4, 7, 3],
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 2,
        },
      ],
    },
    projectDistribution: {
      labels: ['تطوير', 'تصميم', 'تسويق', 'إدارة'],
      datasets: [
        {
          data: [35, 25, 20, 20],
          backgroundColor: [
            'rgba(59, 130, 246, 0.7)',
            'rgba(16, 185, 129, 0.7)',
            'rgba(249, 115, 22, 0.7)',
            'rgba(139, 92, 246, 0.7)',
          ],
        },
      ],
    },
    priorityDistribution: {
      labels: ['عالي', 'متوسط', 'منخفض'],
      datasets: [
        {
          label: 'عدد المهام',
          data: [12, 19, 8],
          backgroundColor: [
            'rgba(239, 68, 68, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(16, 185, 129, 0.7)',
          ],
          borderWidth: 1,
        },
      ],
    },
  };

  useEffect(() => {
    // في التطبيق الحقيقي سيتم جلب البيانات من API
    setStats({
      totalTasks: 39,
      completedTasks: 27,
      ongoingProjects: 5,
      overdueItems: 3,
    });
  }, []);

  const StatCard = ({ icon: Icon, title, value, trend }) => (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="stat-icon">
        <Icon />
      </div>
      <div className="stat-info">
        <h3>{title}</h3>
        <p className="stat-value">{value}</p>
        {trend && <span className={`trend ${trend > 0 ? 'positive' : 'negative'}`}>
          {trend > 0 ? '+' : ''}{trend}%
        </span>}
      </div>
    </motion.div>
  );

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: {
            family: "'Inter', sans-serif",
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <h2>التحليلات والتقارير</h2>
          <p>نظرة عامة على أداء المشاريع والمهام</p>
        </div>
        <div className="time-range-filter">
          <button
            className={`filter-btn ${timeRange === 'week' ? 'active' : ''}`}
            onClick={() => setTimeRange('week')}
          >
            أسبوعي
          </button>
          <button
            className={`filter-btn ${timeRange === 'month' ? 'active' : ''}`}
            onClick={() => setTimeRange('month')}
          >
            شهري
          </button>
          <button
            className={`filter-btn ${timeRange === 'year' ? 'active' : ''}`}
            onClick={() => setTimeRange('year')}
          >
            سنوي
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={FiCheckCircle}
          title="إجمالي المهام"
          value={stats.totalTasks}
          trend={15}
        />
        <StatCard
          icon={FiTrendingUp}
          title="المهام المكتملة"
          value={stats.completedTasks}
          trend={8}
        />
        <StatCard
          icon={FiCalendar}
          title="المشاريع الجارية"
          value={stats.ongoingProjects}
          trend={-3}
        />
        <StatCard
          icon={FiClock}
          title="العناصر المتأخرة"
          value={stats.overdueItems}
          trend={-12}
        />
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>تقدم المهام الأسبوعي</h3>
          <Line data={mockData.weeklyProgress} options={chartOptions} />
        </div>

        <div className="chart-card">
          <h3>توزيع المشاريع حسب التصنيف</h3>
          <Pie data={mockData.projectDistribution} />
        </div>

        <div className="chart-card">
          <h3>توزيع المهام حسب الأولوية</h3>
          <Bar data={mockData.priorityDistribution} options={chartOptions} />
        </div>
      </div>
    </div>
  );
};

export default Analytics;