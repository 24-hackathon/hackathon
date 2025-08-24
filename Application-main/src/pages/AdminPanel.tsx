import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, CheckCircle, XCircle, Clock, Edit, Save, X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Application {
  id: string;
  userId: string;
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
  userEmail: string;
  userFullName: string;
}

const AdminPanel = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    status: '',
    assignedProject: '',
    batch: '',
    role: ''
  });

  const fetchApplications = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/admin/applications');
      setApplications(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to fetch applications');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleStatusUpdate = async (applicationId: string, updates: any) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/applications/${applicationId}`, updates);
      toast.success('Application updated successfully');
      fetchApplications();
      setEditingId(null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update application');
    }
  };

  const startEditing = (application: Application) => {
    setEditingId(application.id);
    setEditForm({
      status: application.status,
      assignedProject: application.assignedProject || '',
      batch: application.batch || '',
      role: application.role || ''
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({
      status: '',
      assignedProject: '',
      batch: '',
      role: ''
    });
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

  const stats = {
    total: applications.length,
    pending: applications.filter(app => app.status === 'pending').length,
    approved: applications.filter(app => app.status === 'approved').length,
    rejected: applications.filter(app => app.status === 'rejected').length
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
        <p className="text-gray-600 mt-2">Manage project applications and assignments</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-lg rounded-xl p-6 border border-gray-200 shadow-lg"
        >
          <div className="flex items-center">
            <Users className="text-blue-600" size={24} />
            <div className="ml-3">
              <p className="text-sm text-gray-600">Total Applications</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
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
              <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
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
              <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/80 backdrop-blur-lg rounded-xl p-6 border border-gray-200 shadow-lg"
        >
          <div className="flex items-center">
            <XCircle className="text-red-600" size={24} />
            <div className="ml-3">
              <p className="text-sm text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Applications Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white/80 backdrop-blur-lg rounded-xl border border-gray-200 shadow-lg overflow-hidden"
      >
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Applications</h3>
        </div>
        <div className="overflow-x-auto">
          {applications.length === 0 ? (
            <div className="text-center py-8">
              <Users className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600">No applications found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {applications.map((application, index) => (
                <motion.div
                  key={application.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6 hover:bg-gray-50/50 transition-colors"
                >
                  {editingId === application.id ? (
                    // Edit Form
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                          <select
                            value={editForm.status}
                            onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>
                        {editForm.status === 'approved' && (
                          <>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                              <input
                                type="text"
                                value={editForm.assignedProject}
                                onChange={(e) => setEditForm({ ...editForm, assignedProject: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                                placeholder="Assigned project"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Batch</label>
                              <input
                                type="text"
                                value={editForm.batch}
                                onChange={(e) => setEditForm({ ...editForm, batch: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                                placeholder="Batch name"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                              <input
                                type="text"
                                value={editForm.role}
                                onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                                placeholder="Role/Position"
                              />
                            </div>
                          </>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleStatusUpdate(application.id, editForm)}
                          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <Save size={16} className="mr-1" />
                          Save
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={cancelEditing}
                          className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                        >
                          <X size={16} className="mr-1" />
                          Cancel
                        </motion.button>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <div>
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">{application.userFullName}</h4>
                          <p className="text-gray-600">{application.userEmail}</p>
                          <p className="text-gray-600">{application.phone}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(application.status)}`}>
                            {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                          </span>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => startEditing(application)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit size={16} />
                          </motion.button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="font-medium text-gray-700">Skills:</p>
                          <p className="text-gray-600">{application.skills.join(', ')}</p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-700">Experience:</p>
                          <p className="text-gray-600">{application.experienceLevel}</p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-700">Preferences:</p>
                          <p className="text-gray-600">{application.projectPreferences.join(', ')}</p>
                        </div>
                      </div>
                      
                      {application.status === 'approved' && (application.assignedProject || application.batch || application.role) && (
                        <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                          <p className="font-medium text-green-800 mb-2">Assignment Details:</p>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            {application.assignedProject && (
                              <div>
                                <p className="font-medium text-green-700">Project:</p>
                                <p className="text-green-600">{application.assignedProject}</p>
                              </div>
                            )}
                            {application.batch && (
                              <div>
                                <p className="font-medium text-green-700">Batch:</p>
                                <p className="text-green-600">{application.batch}</p>
                              </div>
                            )}
                            {application.role && (
                              <div>
                                <p className="font-medium text-green-700">Role:</p>
                                <p className="text-green-600">{application.role}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <div className="mt-4">
                        <p className="font-medium text-gray-700">Motivation:</p>
                        <p className="text-gray-600 text-sm mt-1">{application.motivation}</p>
                      </div>
                      
                      <div className="mt-4 text-xs text-gray-500">
                        Applied: {new Date(application.createdAt).toLocaleString()}
                        {application.updatedAt !== application.createdAt && (
                          <span className="ml-4">
                            Updated: {new Date(application.updatedAt).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default AdminPanel;