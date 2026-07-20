import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SearchBar from '../components/common/SearchBar';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Modal from '../components/common/Modal';

const emptyForm = {
  standard: '',
  partModelling: '',
  shapeAndGrade: '',
  numbering: '',
  phasing: '',
  fileRequirement: '',
  remarks: '',
};

/**
 * Fabrication Inquiry Page - Full CRUD
 */
const Fabrication = () => {
  const [fabrications, setFabrications] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchFabrications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/fabrication', {
        params: { page, limit: 10, search },
      });
      setFabrications(data.fabrications);
      setPagination(data.pagination);
    } catch (error) {
      toast.error('Failed to load fabrication records');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchFabrications();
  }, [fetchFabrications]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      standard: item.standard || '',
      partModelling: item.partModelling || '',
      shapeAndGrade: item.shapeAndGrade || '',
      numbering: item.numbering || '',
      phasing: item.phasing || '',
      fileRequirement: item.fileRequirement || '',
      remarks: item.remarks || '',
    });
    setModalOpen(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.standard) {
      toast.error('Standard is required');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/fabrication/${editing._id}`, form);
        toast.success('Fabrication record updated');
      } else {
        await api.post('/fabrication', form);
        toast.success('Fabrication record created');
      }
      setModalOpen(false);
      fetchFabrications();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/fabrication/${deleteTarget._id}`);
      toast.success('Fabrication record deleted');
      setDeleteTarget(null);
      fetchFabrications();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete');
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
            placeholder="Search fabrications..."
          />
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Fabrication
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : fabrications.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-sm">No fabrication inquiries found</p>
            <button
              onClick={openCreate}
              className="mt-3 text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Create your first record
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 font-medium text-gray-500">
                      Standard
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 hidden md:table-cell">
                      Part Modelling
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 hidden lg:table-cell">
                      Shape & Grade
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 hidden lg:table-cell">
                      Numbering
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500 hidden xl:table-cell">
                      Phasing
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {fabrications.map((item) => (
                    <tr
                      key={item._id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {item.standard}
                      </td>
                      <td className="px-4 py-3 text-gray-700 hidden md:table-cell">
                        {item.partModelling || '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">
                        {item.shapeAndGrade || '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">
                        {item.numbering || '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden xl:table-cell">
                        {item.phasing || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEdit(item)}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(item)}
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
        title={editing ? 'Edit Fabrication Inquiry' : 'New Fabrication Inquiry'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Standard <span className="text-red-500">*</span>
              </label>
              <input
                name="standard"
                value={form.standard}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Part Modelling
              </label>
              <input
                name="partModelling"
                value={form.partModelling}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Shape & Grade
              </label>
              <input
                name="shapeAndGrade"
                value={form.shapeAndGrade}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Numbering
              </label>
              <input
                name="numbering"
                value={form.numbering}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phasing
              </label>
              <input
                name="phasing"
                value={form.phasing}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                File Requirement
              </label>
              <input
                name="fileRequirement"
                value={form.fileRequirement}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Remarks
              </label>
              <textarea
                name="remarks"
                value={form.remarks}
                onChange={handleChange}
                rows={3}
                className={inputClass}
              />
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
              {saving
                ? 'Saving...'
                : editing
                  ? 'Update Record'
                  : 'Create Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Fabrication Record"
        message={`Are you sure you want to delete "${deleteTarget?.standard}"? This action cannot be undone.`}
        confirmText="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Fabrication;
