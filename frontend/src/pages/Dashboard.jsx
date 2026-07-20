import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Wrench, Users, Plus, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import LoadingSpinner from '../components/common/LoadingSpinner';

/**
 * Dashboard Home Page
 */
const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({ jobs: 0, fabrications: 0, users: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [jobsRes, fabRes] = await Promise.all([
          api.get('/jobs?limit=1'),
          api.get('/fabrication?limit=1'),
        ]);

        const newStats = {
          jobs: jobsRes.data.pagination.total,
          fabrications: fabRes.data.pagination.total,
          users: 0,
        };

        if (isAdmin) {
          const usersRes = await api.get('/users?limit=1');
          newStats.users = usersRes.data.pagination.total;
        }

        setStats(newStats);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [isAdmin]);

  if (loading) return <LoadingSpinner />;

  const cards = [
    {
      title: 'Job Inquiries',
      count: stats.jobs,
      icon: Briefcase,
      color: 'bg-blue-500',
      lightColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      link: '/jobs',
    },
    {
      title: 'Fabrication Inquiries',
      count: stats.fabrications,
      icon: Wrench,
      color: 'bg-sky-500',
      lightColor: 'bg-sky-50',
      textColor: 'text-sky-600',
      link: '/fabrication',
    },
    ...(isAdmin
      ? [
          {
            title: 'Total Users',
            count: stats.users,
            icon: Users,
            color: 'bg-indigo-500',
            lightColor: 'bg-indigo-50',
            textColor: 'text-indigo-600',
            link: '/users',
          },
        ]
      : []),
  ];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 lg:p-8 text-white">
        <h1 className="text-2xl lg:text-3xl font-bold mb-1">
          Welcome back, {user?.fullName?.split(' ')[0]}!
        </h1>
        <p className="text-primary-200 text-sm">
          EMCOBE Engineering & Consultants — Job Management System
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Link
            key={card.title}
            to={card.link}
            className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className={`w-11 h-11 ${card.lightColor} rounded-xl flex items-center justify-center`}
              >
                <card.icon className={`w-5 h-5 ${card.textColor}`} />
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-primary-500 transition-colors" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.count}</p>
            <p className="text-sm text-gray-500 mt-0.5">{card.title}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          Quick Actions
        </h3>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Job Inquiry
          </Link>
          <Link
            to="/fabrication"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Fabrication Inquiry
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
