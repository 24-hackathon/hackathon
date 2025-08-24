import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Clock, CheckCircle, XCircle, Bell, User, Mail, Phone, Calendar, Award } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

interface Application {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  skills: string[];
  experienceLevel: string;
  projectPreferences: string[];
  motivation: string;
  status: 'pending' | 'approved' | 'rejected';
  assignedProject?: string;
  batch?: string;
  role?: string;
  createdAt: string;
  updatedAt: string;
}

interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  read: boolean;
  createdAt: string;
}

const Dashboard = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchApplications = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/applications/my');
      setApplications(response.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/notifications');
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([fetchApplications(), fetchNotifications()]);
      setLoading(false);
    };

    fetchData();

    // Listen for real-time updates
    const handleApplicationUpdate = () => {
      fetchApplications();
      fetchNotifications();
    };

    window.addEventListener('applicationUpdate', handleApplicationUpdate);

    return () => {
      window.removeEventListener('applicationUpdate', handleApplicationUpdate);
    };
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="text-yellow-500" size={20} />;
      case 'approved':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'rejected':
        return <XCircle className="text-red-500" size={20} />;
      default:
        return <Clock className="text-gray-500" size={20} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const approvedApplication = applications.find(app => app.status === 'approved');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.fullName}!</h1>
        <p className="text-gray-600 mt-2">Here's an overview of your applications and activities.</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/80 backdrop-blur-lg rounded-xl p-6 border border-gray-200 shadow-lg"
            >
              <div className="flex items-center">
                <FileText className="text-blue-600" size={24} />
                <div className="ml-3">
                  <p className="text-sm text-gray-600">Total Applications</p>
                  <p className="text-2xl font-bold text-gray-900">{applications.length}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/80 backdrop-blur-lg rounded-xl p-6 border border-gray-200 shadow-lg"
            >
              <div className="flex items-center">
                <Clock className="text-yellow-600" size={24} />
                <div className="ml-3">
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {applications.filter(app => app.status === 'pending').length}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/80 backdrop-blur-lg rounded-xl p-6 border border-gray-200 shadow-lg"
            >
              <div className="flex items-center">
                <CheckCircle className="text-green-600" size={24} />
                <div className="ml-3">
                  <p className="text-sm text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {applications.filter(app => app.status === 'approved').length}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Approved Project Details */}
          {approvedApplication && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6"
            >
              <div className="flex items-center mb-4">
                <Award className="text-green-600" size={24} />
                <h3 className="text-lg font-semibold text-gray-900 ml-2">Project Assignment</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Project</p>
                  <p className="font-medium text-gray-900">{approvedApplication.assignedProject}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Batch</p>
                  <p className="font-medium text-gray-900">{approvedApplication.batch}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Role</p>
                  <p className="font-medium text-gray-900">{approvedApplication.role}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Applications List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white/80 backdrop-blur-lg rounded-xl border border-gray-200 shadow-lg"
          >
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">My Applications</h3>
            </div>
            <div className="p-6">
              {applications.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-600">No applications yet. Start by enrolling in a project!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((application, index) => (
                    <motion.div
                      key={application.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            {getStatusIcon(application.status)}
                            <span className={`ml-2 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(application.status)}`}>
                              {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center text-gray-600">
                              <User size={16} className="mr-2" />
                              {application.fullName}
                            </div>
                            <div className="flex items-center text-gray-600">
                              <Mail size={16} className="mr-2" />
                              {application.email}
                            </div>
                            <div className="flex items-center text-gray-600">
                              <Phone size={16} className="mr-2" />
                              {application.phone}
                            </div>
                            <div className="flex items-center text-gray-600">
                              <Calendar size={16} className="mr-2" />
                              {new Date(application.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                          <div className="mt-3">
                            <p className="text-sm text-gray-600">
                              <strong>Skills:</strong> {application.skills.join(', ')}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              <strong>Experience:</strong> {application.experienceLevel}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              <strong>Preferences:</strong> {application.projectPreferences.join(', ')}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recent Notifications */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white/80 backdrop-blur-lg rounded-xl border border-gray-200 shadow-lg"
          >
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center">
                <Bell className="text-blue-600" size={20} />
                <h3 className="text-lg font-semibold text-gray-900 ml-2">Recent Notifications</h3>
              </div>
            </div>
            <div className="p-6">
              {notifications.length === 0 ? (
                <p className="text-gray-600 text-sm">No notifications yet.</p>
              ) : (
                <div className="space-y-3">
                  {notifications.slice(0, 5).map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-3 rounded-lg border ${
                        notification.read ? 'bg-gray-50 border-gray-200' : 'bg-blue-50 border-blue-200'
                      }`}
                    >
                      <p className="text-sm text-gray-800">{notification.message}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white/80 backdrop-blur-lg rounded-xl border border-gray-200 shadow-lg"
          >
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <a
                  href="/enroll"
                  className="block w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-center py-2 px-4 rounded-lg font-medium hover:shadow-lg transition-all"
                >
                  New Application
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;