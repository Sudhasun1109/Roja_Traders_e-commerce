import React, { useState, useEffect } from 'react';
import { X, Star, MessageSquareHeart, User, Phone, Send, CheckCircle2, Heart } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function FeedbackModal({ isOpen, onClose }) {
  const { isCustomerLoggedIn, customerUser } = useAuth();
  const { success, error } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackType, setFeedbackType] = useState('general');
  const [message, setMessage] = useState('');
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
      setRating(5);
      setHoverRating(0);
      setFeedbackType('general');
      setMessage('');
    }
  }, [isOpen, isCustomerLoggedIn, customerUser]);

  if (!isOpen) return null;

  const categories = [
    { id: 'general', label: 'General / பொதுவானது' },
    { id: 'product_quality', label: 'Product Quality / தரம்' },
    { id: 'delivery', label: 'Delivery / டெலிவரி' },
    { id: 'suggestions', label: 'Suggestions / ஆலோசனை' },
    { id: 'service', label: 'Service / சேவை' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanName = customerName.trim();
    const cleanMsg = message.trim();

    if (!cleanName) {
      error('Please enter your name');
      return;
    }

    if (!cleanMsg) {
      error('Please enter your feedback message');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customer_name: cleanName,
        customer_phone: customerPhone ? customerPhone.replace(/[^0-9]/g, '') : null,
        rating,
        feedback_type: feedbackType,
        message: cleanMsg
      };

      await api.post('/feedbacks', payload);
      setSubmitted(true);
      success('Thank you! Your feedback has been received.');
      setTimeout(() => {
        onClose();
      }, 2200);
    } catch (err) {
      error(err.response?.data?.message || err.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white p-4 sm:p-5 relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300 shrink-0">
              <MessageSquareHeart className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight leading-tight">
                Share Your Feedback
              </h3>
              <p className="text-[11px] text-emerald-200/90 font-medium">
                உங்கள் கருத்து எங்களின் சேவையை மேம்படுத்த உதவும்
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

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-4">
          {submitted ? (
            <div className="py-8 text-center space-y-2.5">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-inner">
                <Heart className="w-7 h-7 fill-emerald-600" />
              </div>
              <h4 className="text-lg font-black text-slate-900">Thank You So Much!</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                We truly appreciate your valuable thoughts. Roja Traders is committed to giving you the best experience!
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Star Rating Selector */}
              <div className="text-center py-1">
                <span className="block text-xs font-bold text-slate-700 mb-1.5">
                  How was your experience with Roja Traders?
                </span>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating || rating) >= star;
                    return (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transform hover:scale-125 transition-transform cursor-pointer focus:outline-none"
                        aria-label={`${star} star rating`}
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            active
                              ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                              : 'text-slate-200 fill-slate-100'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-bold text-amber-600 block mt-1">
                  {rating === 5 && 'Outstanding ⭐⭐⭐⭐⭐'}
                  {rating === 4 && 'Very Good ⭐⭐⭐⭐'}
                  {rating === 3 && 'Good ⭐⭐⭐'}
                  {rating === 2 && 'Needs Improvement ⭐⭐'}
                  {rating === 1 && 'Poor ⭐'}
                </span>
              </div>

              {/* Category Pills */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Feedback Topic
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setFeedbackType(c.id)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                        feedbackType === c.id
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number (Optional)
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="WhatsApp number"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Your Thoughts / Suggestions <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Tell us what you liked or how we can improve..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium resize-none"
                />
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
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
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Feedback</span>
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
