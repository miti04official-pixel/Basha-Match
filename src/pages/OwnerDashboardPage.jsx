import React, { useState, useEffect } from 'react';
import HouseIllustration from '../components/HouseIllustration';
import { useAuth } from '../context/AuthContext';
import { Plus, MessageSquare, Calendar, Home, CheckCircle2, Lock, X, Send, Eye } from 'lucide-react';

export default function OwnerDashboardPage({ onNavigate, onSelectProperty }) {
  const { user, authFetch } = useAuth();
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Inquiry Reply / View modal
  const [activeInquiry, setActiveInquiry] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replySuccess, setReplySuccess] = useState(false);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [propsRes, inqRes] = await Promise.all([
        authFetch('/api/properties'),
        authFetch('/api/inquiries')
      ]);

      if (propsRes.ok) {
        const propsData = await propsRes.json();
        setProperties(propsData);
      }

      if (inqRes.ok) {
        const inqData = await inqRes.json();
        setInquiries(inqData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!activeInquiry || !replyText.trim()) return;

    try {
      const res = await authFetch(`/api/inquiries/${activeInquiry.id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ replyText: replyText.trim() })
      });

      if (res.ok) {
        setReplySuccess(true);
        // Update local state
        setInquiries(prev => prev.map(inq => inq.id === activeInquiry.id ? { ...inq, reply: replyText.trim(), status: 'replied' } : inq));
        setTimeout(() => {
          setReplySuccess(false);
          setActiveInquiry(null);
          setReplyText('');
        }, 1000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Auth gate: strictly requires sign-in to view listings and owner dashboard
  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#F8FFFF] px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-[#D9EEEE] text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#E6FAFA] text-[#0B8996] mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-[#073F49]">
              Authentication Required
            </h2>
            <p className="text-sm text-[#5E8992]">
              You must sign in as an Owner to access the Owner Dashboard, manage listings, and reply to tenant inquiries.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => onNavigate('sign-in')}
              className="flex-1 py-3 rounded-full bg-[#0B8996] text-white font-bold text-sm hover:bg-[#075E67] transition-all shadow-md"
            >
              Sign In
            </button>
            <button
              onClick={() => onNavigate('sign-up')}
              className="flex-1 py-3 rounded-full border border-[#0B8996] text-[#0B8996] font-bold text-sm hover:bg-[#F4FFFF] transition-all"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleDeleteProperty = async (e, propertyId) => {
    e.stopPropagation();
    if (!window.confirm('Delete this listing?')) return;
    try {
      const res = await authFetch(`/api/properties/${propertyId}`, { method: 'DELETE' });
      if (res.ok) {
        setProperties(prev => prev.filter(p => p.id !== propertyId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Show properties listed by this user (demo owner falls back to first 2 seeded listings)
  const ownedByUser = properties.filter(
    p => p.owner?.email?.toLowerCase() === user?.email?.toLowerCase()
  );
  const myProperties = ownedByUser.length > 0
    ? ownedByUser
    : (user?.email === 'owner@basamatch.com' ? properties.slice(0, 2) : []);

  const viewingsCount = inquiries.filter(i => i.type === 'viewing').length;

  // Fallback demo inquiries if API is empty
  const displayInquiries = inquiries.length > 0 ? inquiries : [
    {
      id: 'inq_1',
      senderName: 'Sadia Rahman',
      message: 'Interested in Modern 2 Bedroom',
      note: 'Interested in Modern 2 Bedroom',
      action: 'Reply'
    },
    {
      id: 'inq_2',
      senderName: 'Tanvir Hasan',
      message: 'Viewing request • Tomorrow',
      note: 'Viewing request • Tomorrow',
      action: 'View'
    },
    {
      id: 'inq_3',
      senderName: 'Nusrat Jahan',
      message: 'Question about parking',
      note: 'Question about parking',
      action: 'Reply'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8FFFF] pb-24">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 pt-8 space-y-8">
        
        {/* Header section matching 10_owner_dashboard.svg */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-[36px] font-extrabold text-[#073F49] tracking-tight">
              Owner dashboard
            </h1>
            <p className="text-[14px] text-[#5E8992]">
              Manage your listings, inquiries and viewings.
            </p>
          </div>

          <button
            onClick={() => onNavigate('list-property')}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B8996] hover:bg-[#075E67] text-white font-bold text-[14px] shadow-sm hover:shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add property</span>
          </button>
        </div>

        {/* 4 Stat Cards Row matching 10_owner_dashboard.svg */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: Active Listings */}
          <div className="bg-white rounded-[20px] p-6 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-1">
            <div className="text-[30px] font-extrabold text-[#0B8996] leading-tight">
              {myProperties.length}
            </div>
            <div className="text-[13px] text-[#5E8992] font-medium">
              Active listings
            </div>
          </div>

          {/* Card 2: New inquiries */}
          <div className="bg-white rounded-[20px] p-6 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-1">
            <div className="text-[30px] font-extrabold text-[#0B8996] leading-tight">
              {inquiries.length}
            </div>
            <div className="text-[13px] text-[#5E8992] font-medium">
              Total inquiries
            </div>
          </div>

          {/* Card 3: Viewings this week */}
          <div className="bg-white rounded-[20px] p-6 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-1">
            <div className="text-[30px] font-extrabold text-[#0B8996] leading-tight">
              {viewingsCount}
            </div>
            <div className="text-[13px] text-[#5E8992] font-medium">
              Scheduled viewings
            </div>
          </div>

          {/* Card 4: Response rate */}
          <div className="bg-white rounded-[20px] p-6 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-1">
            <div className="text-[30px] font-extrabold text-[#0B8996] leading-tight">
              {user.responseRate || '92%'}
            </div>
            <div className="text-[13px] text-[#5E8992] font-medium">
              Response rate
            </div>
          </div>

        </div>

        {/* Content Section: Left Listings (850) + Right Recent Inquiries (410) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Your listings matching 10_owner_dashboard.svg */}
          <div className="lg:col-span-8 bg-white rounded-[22px] p-7 sm:p-8 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[22px] font-extrabold text-[#073F49]">
                Your listings
              </h2>
              <button
                onClick={() => onNavigate('list-property')}
                className="text-xs font-bold text-[#0B8996] hover:underline"
              >
                + Add another
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[1, 2].map(i => (
                  <div key={i} className="h-64 rounded-[18px] bg-[#F8FFFF] border border-[#D9EEEE] animate-pulse" />
                ))}
              </div>
            ) : myProperties.length === 0 ? (
              <div className="text-center py-10 bg-[#F8FFFF] rounded-2xl border border-dashed border-[#CBE7E9] space-y-3">
                <p className="text-sm font-bold text-[#073F49]">You haven&apos;t listed any properties yet.</p>
                <button
                  onClick={() => onNavigate('list-property')}
                  className="px-5 py-2.5 rounded-full bg-[#0B8996] text-white text-xs font-bold hover:bg-[#075E67]"
                >
                  ＋ Add your first property
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {myProperties.map((prop) => (
                  <div
                    key={prop.id}
                    onClick={() => onSelectProperty && onSelectProperty(prop.id)}
                    className="group cursor-pointer bg-white rounded-[18px] p-4 shadow-sm border border-[#D9EEEE] hover:border-[#0B8996] hover:shadow-xl transition-all flex flex-col"
                  >
                    <div className="w-full h-36 rounded-[14px] bg-[#B8EFF1] flex items-center justify-center relative overflow-hidden group-hover:scale-[1.01] transition-transform">
                      {prop.photos && prop.photos.length > 0 ? (
                        <img src={prop.photos[0]} alt={prop.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-40 p-3">
                          <HouseIllustration className="w-full h-auto drop-shadow-sm" />
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 text-[#0B8996] font-bold text-[11px] shadow-sm">
                        Active
                      </span>
                      {prop.owner?.email?.toLowerCase() === user?.email?.toLowerCase() && (
                        <button
                          type="button"
                          onClick={(e) => handleDeleteProperty(e, prop.id)}
                          title="Delete listing"
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 hover:bg-red-600 text-[#073F49] hover:text-white flex items-center justify-center shadow-sm transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="p-2 pt-3 flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <h3 className="text-[17px] font-extrabold text-[#073F49] group-hover:text-[#0B8996] transition-colors leading-snug truncate">
                          {prop.title}
                        </h3>
                        <p className="text-[12px] text-[#5E8992] pt-1 font-medium truncate">
                          {prop.location} • {prop.bedrooms} Bed • {prop.bathrooms} Bath
                        </p>
                      </div>
                      <div className="pt-2 text-[17px] font-extrabold text-[#0B8996]">
                        ৳{prop.rent.toLocaleString()} <span className="text-[12px] font-normal text-[#5E8992]">/ month</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Recent inquiries matching 10_owner_dashboard.svg */}
          <div className="lg:col-span-4 bg-white rounded-[22px] p-7 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-6">
            <h2 className="text-[22px] font-extrabold text-[#073F49]">
              Recent inquiries
            </h2>

            <div className="space-y-4">
              {displayInquiries.slice(0, 3).map((inq, index) => {
                const isViewing = inq.type === 'viewing' || inq.message?.includes('Viewing');
                return (
                  <div key={inq.id || index}>
                    <div className="flex items-center justify-between gap-3 py-1">
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-[15px] font-bold text-[#073F49] truncate">
                          {inq.senderName}
                        </div>
                        <div className="text-[12px] text-[#5E8992] truncate">
                          {inq.message || inq.note}
                        </div>
                        {inq.reply && (
                          <div className="text-[11px] text-emerald-600 font-medium">
                            ✓ Replied
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          setActiveInquiry(inq);
                          setReplyText(inq.reply || '');
                        }}
                        className="px-5 py-2 rounded-full bg-[#0B8996] hover:bg-[#075E67] text-white font-bold text-[14px] shadow-sm transition-all flex-shrink-0"
                      >
                        {isViewing ? 'View' : 'Reply'}
                      </button>
                    </div>

                    {index < 2 && (
                      <div className="border-b border-[#E5F2F2] mt-4" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* Inquiry Reply / Viewing Detail Modal */}
      {activeInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#D9EEEE] relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setActiveInquiry(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-[#5E8992] hover:bg-[#F4FFFF] hover:text-[#073F49]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-extrabold text-[#073F49] mb-1">
              Inquiry from {activeInquiry.senderName}
            </h3>
            <p className="text-xs text-[#5E8992] mb-4">
              {activeInquiry.senderEmail || 'Prospective Tenant'} • {activeInquiry.senderPhone || '+880 1700-000000'}
            </p>

            <div className="bg-[#F8FFFF] p-4 rounded-2xl border border-[#D9EEEE] mb-4 space-y-1">
              <div className="text-xs font-bold text-[#5E8992] uppercase">Message</div>
              <div className="text-sm text-[#073F49] font-medium">
                {activeInquiry.message || activeInquiry.note}
              </div>
            </div>

            {replySuccess && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Response submitted successfully!</span>
              </div>
            )}

            <form onSubmit={handleSendReply} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Your Reply to Tenant
                </label>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                  placeholder="Type your response or viewing confirmation here..."
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveInquiry(null)}
                  className="flex-1 py-2.5 rounded-full border border-[#D9EEEE] text-[#5E8992] font-bold text-sm hover:bg-[#F8FFFF]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#0B8996] text-white font-bold text-sm hover:bg-[#075E67] shadow-md flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Reply</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

