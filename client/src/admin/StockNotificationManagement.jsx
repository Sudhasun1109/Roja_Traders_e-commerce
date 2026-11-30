import React, { useState, useEffect } from 'react';
import {
  Bell,
  Search,
  Phone,
  MessageCircle,
  CheckCircle2,
  Clock,
  Trash2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Package,
  Calendar,
  Filter
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { getImageUrl, DEFAULT_PRODUCT_IMAGE } from '../utils/urlHelper';
import Pagination from '../components/Pagination';

export default function StockNotificationManagement() {
  const { success, error } = useToast();

  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, contacted: 0, restocked: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalNotifications, setTotalNotifications] = useState(0);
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

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.set('search', searchTerm);
      if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter);
      params.set('page', currentPage);
      params.set('limit', pageSize);

      const res = await api.get(`/admin/stock-notifications?${params.toString()}`);
      if (res.data?.notifications) {
        setNotifications(res.data.notifications);
      }
      if (res.data?.pagination) {
        setTotalNotifications(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
      }
      if (res.data?.stats) {
        setStats(res.data.stats);
      }
    } catch (err) {
      error(err.message || 'Failed to load stock requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  useEffect(() => {
    fetchNotifications();
  }, [searchTerm, statusFilter, currentPage, pageSize]);

  // Status Change
  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.put(`/admin/stock-notifications/${id}/status`, { status: nextStatus });
      success(`Request marked as "${nextStatus}"`);
      fetchNotifications();
    } catch (err) {
      error(err.message || 'Failed to update status');
    }
  };

  // Direct WhatsApp Notify
  const handleNotifyWhatsApp = (item) => {
    const cleanPhone = (item.customer_phone || '').replace(/[^0-9]/g, '');
    const cleanNum = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
    const text = encodeURIComponent(
      `Hello ${item.customer_name}! 👋\n\nGood news from *Roja Traders*!\nYour requested product *${item.product_name}* is now back in stock and available for order.\n\nLet us know if you would like us to reserve or deliver this for you!\n\nRoja Traders - Wholesale & Retail Provisions`
    );
    window.open(`https://wa.me/${cleanNum}?text=${text}`, '_blank');
  };

  // Delete Handlers
  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      if (deleteModal.type === 'single') {
        await api.delete(`/admin/stock-notifications/${deleteModal.targetId}`);
        success('Notification request deleted successfully');
      } else {
        await api.post('/admin/stock-notifications/bulk-delete', { ids: selectedIds });
        success(`${selectedIds.length} notification requests deleted successfully`);
        setSelectedIds([]);
      }
      setDeleteModal({ isOpen: false, type: 'single', targetId: null, targetName: '' });
      fetchNotifications();
    } catch (err) {
      error(err.message || 'Failed to delete notification request');
    } finally {
      setDeleting(false);
    }
  };

  const allOnPageSelected =
    notifications.length > 0 && notifications.every((n) => selectedIds.includes(n.id));

  const handleToggleSelectAll = () => {
    if (allOnPageSelected) {
      const pageIds = notifications.map((n) => n.id);
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      const pageIds = notifications.map((n) => n.id);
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
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                Stock Restock Requests (Notify Me)
              </h1>
              <p className="text-xs text-gray-500">
                Customers waiting for out-of-stock products to be restocked.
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
                targetName: `${selectedIds.length} requests`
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
              Total Requests
            </span>
            <p className="text-xl sm:text-2xl font-black text-gray-900 mt-0.5">{stats.total}</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-gray-100 text-gray-600 flex items-center justify-center font-bold">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">
              Pending Restock
            </span>
            <p className="text-xl sm:text-2xl font-black text-amber-700 mt-0.5">{stats.pending}</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
              Contacted
            </span>
            <p className="text-xl sm:text-2xl font-black text-blue-700 mt-0.5">{stats.contacted}</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <MessageCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
              Restocked / Closed
            </span>
            <p className="text-xl sm:text-2xl font-black text-emerald-700 mt-0.5">{stats.restocked}</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {[
            { id: 'all', label: `All (${stats.total})` },
            { id: 'pending', label: `Pending (${stats.pending})` },
            { id: 'contacted', label: `Contacted (${stats.contacted})` },
            { id: 'restocked', label: `Restocked (${stats.restocked})` }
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

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by customer, mobile, item..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Main Table / List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-semibold">Loading restock requests...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 mx-auto flex items-center justify-center">
              <Bell className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-gray-800">No stock requests found</h3>
            <p className="text-xs text-gray-500">
              When customers search for out-of-stock products and click "Notify Me", their requests will appear here.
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
                  <th className="py-3 px-4">Product Requested</th>
                  <th className="py-3 px-4">Customer Details</th>
                  <th className="py-3 px-4">Customer Note</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {notifications.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-gray-50/60 transition-colors ${
                        isSelected ? 'bg-emerald-50/40' : ''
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

                      {/* Product */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          {item.product_image && (
                            <img
                              src={getImageUrl(item.product_image)}
                              alt="product"
                              className="w-10 h-10 rounded-xl object-contain bg-slate-50 border border-gray-200 shrink-0 p-0.5"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = DEFAULT_PRODUCT_IMAGE;
                              }}
                            />
                          )}
                          <div>
                            <p className="font-bold text-gray-900">{item.product_name}</p>
                            {item.price && (
                              <span className="text-[11px] font-bold text-emerald-700 font-mono">
                                ₹{item.discount_price || item.price}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Customer */}
                      <td className="py-3 px-4">
                        <p className="font-bold text-gray-900">{item.customer_name}</p>
                        <a
                          href={`tel:${item.customer_phone}`}
                          className="text-[11px] font-mono text-gray-500 hover:text-emerald-700 flex items-center gap-1 mt-0.5"
                        >
                          <Phone className="w-3 h-3 text-gray-400" />
                          <span>{item.customer_phone}</span>
                        </a>
                      </td>

                      {/* Customer Note */}
                      <td className="py-3 px-4 max-w-xs">
                        <p className="text-gray-600 text-[11px] line-clamp-2">
                          {item.notes || <span className="text-gray-400 italic">None</span>}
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

                      {/* Status Dropdown */}
                      <td className="py-3 px-4">
                        <select
                          value={item.status}
                          onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          className={`text-xs font-bold px-2.5 py-1 rounded-xl border focus:outline-none cursor-pointer ${
                            item.status === 'pending'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : item.status === 'contacted'
                              ? 'bg-blue-50 text-blue-800 border-blue-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          <option value="pending">⏳ Pending</option>
                          <option value="contacted">💬 Contacted</option>
                          <option value="restocked">✅ Restocked</option>
                          <option value="cancelled">❌ Cancelled</option>
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* WhatsApp Direct Notify */}
                          <button
                            onClick={() => handleNotifyWhatsApp(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5c] text-white text-[11px] font-bold shadow-2xs hover:shadow transition-all cursor-pointer"
                            title="Send WhatsApp Restock Message"
                          >
                            <MessageCircle className="w-3.5 h-3.5 fill-white stroke-none" />
                            <span>Notify</span>
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() =>
                              setDeleteModal({
                                isOpen: true,
                                type: 'single',
                                targetId: item.id,
                                targetName: `${item.customer_name} (${item.product_name})`
                              })
                            }
                            className="p-1.5 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Request"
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
        {totalNotifications > 0 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-gray-500 font-medium">
              Showing {(currentPage - 1) * pageSize + 1} to{' '}
              {Math.min(currentPage * pageSize, totalNotifications)} of {totalNotifications} requests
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
