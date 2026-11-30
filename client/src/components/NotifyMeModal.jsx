import React, { useState, useEffect } from 'react';
import { X, Bell, Phone, User, FileText, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getImageUrl, DEFAULT_PRODUCT_IMAGE } from '../utils/urlHelper';

export default function NotifyMeModal({ isOpen, onClose, product }) {
  const { isCustomerLoggedIn, customerUser } = useAuth();
  const { success, error } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      if (isCustomerLoggedIn && customerUser) {
        setCustomerName(customerUser.name || '');
        setCustomerPhone(customerUser.mobile_number || '');
      } else {
        setCustomerName('');
        setCustomerPhone('');
      }
      setNotes('');
    }
  }, [isOpen, isCustomerLoggedIn, customerUser]);

  if (!isOpen || !product) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.replace(/[^0-9]/g, '');

    if (!cleanName) {
      error('Please enter your name');
      return;
    }

    if (cleanPhone.length < 10) {
      error('Please enter a valid 10-digit mobile number');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        product_id: product.id || null,
        product_name: product.product_name || product.name || 'Requested Product',
        customer_name: cleanName,
        customer_phone: cleanPhone,
        user_id: customerUser?.id || null,
        notes: notes.trim() || null
      };

      await api.post('/stock-notifications', payload);
      setSubmitted(true);
      success('Notification request saved! We will notify you once restocked.');
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      error(err.response?.data?.message || err.message || 'Failed to submit notification request');
    } finally {
      setSubmitting(false);
    }
  };

  const imageSrc = product.primary_image || (product.images && product.images[0]?.image_url);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white p-4 sm:p-5 relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight leading-tight">
                Notify When In Stock
              </h3>
              <p className="text-[11px] text-emerald-200/90 font-medium">
                சரக்கு வந்ததும் உடனடியாக WhatsApp / SMS அறிவிப்பு
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Product Preview Card */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <img
              src={getImageUrl(imageSrc)}
              alt={product.product_name || 'Product'}
              className="w-12 h-12 rounded-xl object-contain bg-white border border-slate-200 shrink-0 p-0.5"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = DEFAULT_PRODUCT_IMAGE;
              }}
            />
            <div className="flex-1 min-w-0">
              <span className="inline-block text-[9px] font-black uppercase text-red-600 bg-red-50 border border-red-200 px-1.5 py-0.2 rounded mb-0.5">
                Out of Stock
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {product.product_name}
              </h4>
              {product.tamil_name && (
                <p className="text-[11px] text-emerald-800 font-medium truncate">
                  {product.tamil_name}
                </p>
              )}
            </div>
          </div>

          {submitted ? (
            <div className="py-6 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-black text-slate-900">Request Registered!</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                We will send you a direct WhatsApp notification as soon as this item arrives at our store.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Your Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  WhatsApp / Mobile Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono font-medium"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>We only use this to send restock availability alert</span>
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantity or Specific Note (Optional)
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <textarea
                    rows={2}
                    placeholder="e.g. Need 5 packets, or 10 kg bag..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium resize-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md shadow-emerald-700/20 active:scale-98 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-3.5 h-3.5" />
                      <span>Notify Me When In Stock</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
