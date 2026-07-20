import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SearchBar from '../components/common/SearchBar';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Modal from '../components/common/Modal';

/**
 * UI-only action buttons shown below the job form
 */
const JOB_ACTION_BUTTONS = [
  'Design',
  'Scope',
  'Specs',
  'Sequencing',
  'AB Asbuild',
  "RFI's",
  'Sketch',
  'Coord. Doc',
  'Queries',
  'Engineering',
  'Submission',
  'Engineering Queries',
];

const emptyForm = {
  fabricator: '',
  jobName: '',
  dateOfApproval: '',
  fabricatorJobNo: '',
  address: '',
  dateOfBfc: '',
  pm: '',
  pmExecute: '',
  fabricationDate: '',
};

/**
 * Format date for display
 */
const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Format date for input[type=date]
 */
const toInputDate = (date) => {
  if (!date) return '';
  return new Date(date).toISOString().split('T')[0];
};

/**
 * Job Inquiry Page - Full CRUD
 */
const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs', {
        params: { page, limit: 10, search },
      });
      setJobs(data.jobs);
      setPagination(data.pagination);
    } catch (error) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Debounced search reset page
  useEffect(() => {
    setPage(1);
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (job) => {
    setEditing(job);
    setForm({
      fabricator: job.fabricator || '',
      jobName: job.jobName || '',
      dateOfApproval: toInputDate(job.dateOfApproval),
      fabricatorJobNo: job.fabricatorJobNo || '',
      address: job.address || '',
      dateOfBfc: toInputDate(job.dateOfBfc),
      pm: job.pm || '',
      pmExecute: job.pmExecute || '',
      fabricationDate: toInputDate(job.fabricationDate),
    });
    setModalOpen(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fabricator || !form.jobName) {
      toast.error('Fabricator and Job Name are required');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/jobs/${editing._id}`, form);
        toast.success('Job updated successfully');
      } else {
        await api.post('/jobs', form);
        toast.success('Job created successfully');
      }
      setModalOpen(false);
      fetchJobs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/jobs/${deleteTarget._id}`);
      toast.success('Job deleted successfully');
      setDeleteTarget(null);
      fetchJobs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete job');
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent';

  return (
    <div className="animate-fade-in space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="w-full sm:w-72">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search jobs..."
          />
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Job
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : jobs.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-sm">No job inquiries found</p>
            <button
              onClick={openCreate}
              className="mt-3 text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Create your first job
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 font-medium text-gray-500">
                      Fabricator
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500">
                      Job Name
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 hidden md:table-cell">
                      Job No
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 hidden lg:table-cell">
                      PM
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 hidden lg:table-cell">
                      Approval
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {jobs.map((job) => (
                    <tr
                      key={job._id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {job.fabricator}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{job.jobName}</td>
                      <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                        {job.fabricatorJobNo || '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">
                        {job.pm || '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">
                        {formatDate(job.dateOfApproval)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEdit(job)}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(job)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={pagination.page}
              pages={pagination.pages}
              total={pagination.total}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Job Inquiry' : 'New Job Inquiry'}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fabricator <span className="text-red-500">*</span>
              </label>
              <input
                name="fabricator"
                value={form.fabricator}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Name <span className="text-red-500">*</span>
              </label>
              <input
                name="jobName"
                value={form.jobName}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date of Approval
              </label>
              <input
                type="date"
                name="dateOfApproval"
                value={form.dateOfApproval}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fabricator Job No
              </label>
              <input
                name="fabricatorJobNo"
                value={form.fabricatorJobNo}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date of BFC
              </label>
              <input
                type="date"
                name="dateOfBfc"
                value={form.dateOfBfc}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                PM
              </label>
              <input
                name="pm"
                value={form.pm}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                PM Execute
              </label>
              <input
                name="pmExecute"
                value={form.pmExecute}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fabrication Date
              </label>
              <input
                type="date"
                name="fabricationDate"
                value={form.fabricationDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>

          {/* UI-only action buttons */}
          <div className="pt-4 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
              Quick Actions (UI only)
            </p>
            <div className="flex flex-wrap gap-2">
              {JOB_ACTION_BUTTONS.map((label) => (
                <button
                  key={label}
                  type="button"
                  className="px-3 py-1.5 text-xs font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving...' : editing ? 'Update Job' : 'Create Job'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Job"
        message={`Are you sure you want to delete "${deleteTarget?.jobName}"? This action cannot be undone.`}
        confirmText="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Jobs;
