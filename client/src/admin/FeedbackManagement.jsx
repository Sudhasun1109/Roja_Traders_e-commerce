import React, { useState, useEffect } from 'react';
import {
  Star,
  MessageSquareHeart,
  Search,
  Phone,
  MessageCircle,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  RotateCcw,
  Calendar,
  Filter,
  Eye,
  CheckCheck
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Pagination from '../components/Pagination';

export default function FeedbackManagement() {
  const { success, error } = useToast();

  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    reviewed: 0,
    resolved: 0,
    averageRating: 5.0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalFeedbacks, setTotalFeedbacks] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Selection & Bulk delete
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    type: 'single',
    targetId: null,
    targetName: ''
  });
  const [deleting, setDeleting] = useState(false);

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.set('search', searchTerm);
      if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter);
      if (ratingFilter) params.set('rating', ratingFilter);
      params.set('page', currentPage);
      params.set('limit', pageSize);

      const res = await api.get(`/admin/feedbacks?${params.toString()}`);
      if (res.data?.feedbacks) {
        setFeedbacks(res.data.feedbacks);
      }
      if (res.data?.pagination) {
        setTotalFeedbacks(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
      }
      if (res.data?.stats) {
        setStats(res.data.stats);
      }
    } catch (err) {
      error(err.message || 'Failed to load feedbacks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, ratingFilter]);

  useEffect(() => {
    fetchFeedbacks();
  }, [searchTerm, statusFilter, ratingFilter, currentPage, pageSize]);

  // Status Change
  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.put(`/admin/feedbacks/${id}/status`, { status: nextStatus });
      success(`Feedback marked as "${nextStatus}"`);
      fetchFeedbacks();
    } catch (err) {
      error(err.message || 'Failed to update feedback status');
    }
  };

  // WhatsApp Reply
  const handleReplyWhatsApp = (item) => {
    const cleanPhone = (item.customer_phone || '').replace(/[^0-9]/g, '');
    const cleanNum = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
    const text = encodeURIComponent(
      `Hello ${item.customer_name}! 👋\n\nThank you for sharing your feedback with *Roja Traders*!\n\nWe really appreciate your review and suggestions. We are always working to serve you better.\n\nRoja Traders - Wholesale & Retail Provisions`
    );
    window.open(`https://wa.me/${cleanNum}?text=${text}`, '_blank');
  };

  // Delete
  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      if (deleteModal.type === 'single') {
        await api.delete(`/admin/feedbacks/${deleteModal.targetId}`);
        success('Feedback deleted successfully');
      } else {
        await api.post('/admin/feedbacks/bulk-delete', { ids: selectedIds });
        success(`${selectedIds.length} feedbacks deleted successfully`);
        setSelectedIds([]);
      }
      setDeleteModal({ isOpen: false, type: 'single', targetId: null, targetName: '' });
      fetchFeedbacks();
    } catch (err) {
      error(err.message || 'Failed to delete feedback');
    } finally {
      setDeleting(false);
    }
  };

  const allOnPageSelected =
    feedbacks.length > 0 && feedbacks.every((f) => selectedIds.includes(f.id));

  const handleToggleSelectAll = () => {
    if (allOnPageSelected) {
      const pageIds = feedbacks.map((f) => f.id);
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      const pageIds = feedbacks.map((f) => f.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center font-bold">
              <MessageSquareHeart className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                Customer Feedbacks & Ratings
              </h1>
              <p className="text-xs text-gray-500">
                Customer reviews, star ratings, and suggestions submitted through the storefront footer.
              </p>
            </div>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <button
            onClick={() =>
              setDeleteModal({
                isOpen: true,
                type: 'bulk',
                targetId: null,
                targetName: `${selectedIds.length} feedbacks`
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Selected ({selectedIds.length})</span>
          </button>
        )}
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Total Feedbacks
            </span>
            <p className="text-xl sm:text-2xl font-black text-gray-900 mt-0.5">{stats.total}</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-gray-100 text-gray-600 flex items-center justify-center font-bold">
            <MessageSquareHeart className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">
              Average Rating
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <p className="text-xl sm:text-2xl font-black text-amber-600">{stats.averageRating}</p>
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Star className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-rose-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">
              New / Unread
            </span>
            <p className="text-xl sm:text-2xl font-black text-rose-700 mt-0.5">{stats.unread}</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            <Eye className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
              Reviewed / Handled
            </span>
            <p className="text-xl sm:text-2xl font-black text-emerald-700 mt-0.5">
              {Number(stats.reviewed) + Number(stats.resolved)}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {[
            { id: 'all', label: `All (${stats.total})` },
            { id: 'unread', label: `Unread (${stats.unread})` },
            { id: 'reviewed', label: `Reviewed (${stats.reviewed})` },
            { id: 'resolved', label: `Resolved (${stats.resolved})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all shrink-0 cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-gray-900 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Rating Filter & Search */}
        <div className="flex items-center gap-2">
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="text-xs font-bold px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
          >
            <option value="">All Stars ⭐</option>
            <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
            <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
            <option value="3">⭐⭐⭐ (3 Stars)</option>
            <option value="2">⭐⭐ (2 Stars)</option>
            <option value="1">⭐ (1 Star)</option>
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search feedback or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-semibold">Loading feedbacks...</p>
          </div>
        ) : feedbacks.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 mx-auto flex items-center justify-center">
              <MessageSquareHeart className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-gray-800">No feedbacks found</h3>
            <p className="text-xs text-gray-500">
              When customers submit ratings or suggestions via the footer, they will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  <th className="py-3 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={handleToggleSelectAll}
                      className="rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-4">Rating & Category</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Feedback Message</th>
                  <th className="py-3 px-4">Submitted Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {feedbacks.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-gray-50/60 transition-colors ${
                        isSelected ? 'bg-emerald-50/40' : item.status === 'unread' ? 'bg-amber-50/20' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(item.id)}
                          className="rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                        />
                      </td>

                      {/* Rating & Topic */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${
                                star <= item.rating
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-gray-200 fill-gray-100'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full mt-1">
                          {item.feedback_type}
                        </span>
                      </td>

                      {/* Customer */}
                      <td className="py-3 px-4">
                        <p className="font-bold text-gray-900">{item.customer_name}</p>
                        {item.customer_phone ? (
                          <a
                            href={`tel:${item.customer_phone}`}
                            className="text-[11px] font-mono text-gray-500 hover:text-emerald-700 flex items-center gap-1 mt-0.5"
                          >
                            <Phone className="w-3 h-3 text-gray-400" />
                            <span>{item.customer_phone}</span>
                          </a>
                        ) : (
                          <span className="text-[10px] text-gray-400 italic">No phone</span>
                        )}
                      </td>

                      {/* Message */}
                      <td className="py-3 px-4 max-w-sm">
                        <p className="text-gray-800 text-xs font-medium leading-relaxed">
                          {item.message}
                        </p>
                      </td>

                      {/* Date */}
                      <td className="py-3 px-4 text-gray-500 text-[11px]">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-gray-400" />
                          <span>
                            {new Date(item.created_at).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {new Date(item.created_at).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <select
                          value={item.status}
                          onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          className={`text-xs font-bold px-2.5 py-1 rounded-xl border focus:outline-none cursor-pointer ${
                            item.status === 'unread'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : item.status === 'reviewed'
                              ? 'bg-blue-50 text-blue-800 border-blue-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          <option value="unread">🔴 Unread</option>
                          <option value="reviewed">👀 Reviewed</option>
                          <option value="resolved">✅ Resolved</option>
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {item.customer_phone && (
                            <button
                              onClick={() => handleReplyWhatsApp(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5c] text-white text-[11px] font-bold shadow-2xs hover:shadow transition-all cursor-pointer"
                              title="Send WhatsApp Thank You message"
                            >
                              <MessageCircle className="w-3.5 h-3.5 fill-white stroke-none" />
                              <span>Reply</span>
                            </button>
                          )}

                          <button
                            onClick={() =>
                              setDeleteModal({
                                isOpen: true,
                                type: 'single',
                                targetId: item.id,
                                targetName: `Feedback from ${item.customer_name}`
                              })
                            }
                            className="p-1.5 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Feedback"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalFeedbacks > 0 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-gray-500 font-medium">
              Showing {(currentPage - 1) * pageSize + 1} to{' '}
              {Math.min(currentPage * pageSize, totalFeedbacks)} of {totalFeedbacks} feedbacks
            </span>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(p) => setCurrentPage(p)}
            />
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-gray-100 space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-gray-900">Confirm Deletion</h3>
              <p className="text-xs text-gray-500 mt-1">
                Are you sure you want to delete <strong>{deleteModal.targetName}</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() =>
                  setDeleteModal({ isOpen: false, type: 'single', targetId: null, targetName: '' })
                }
                disabled={deleting}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
