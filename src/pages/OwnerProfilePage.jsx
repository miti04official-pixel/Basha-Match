import React, { useState, useEffect } from 'react';
import HouseIllustration from '../components/HouseIllustration';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Plus, LayoutDashboard, MessageSquare, Settings, Lock, Edit3, X, CheckCircle2 } from 'lucide-react';

export default function OwnerProfilePage({ onNavigate, onSelectProperty }) {
  const { user, authFetch, updateProfile } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    city: '',
    bio: ''
  });
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setEditForm({
        name: user.name || 'Rahim Ahmed',
        phone: user.phone || '+880 1819-876543',
        city: user.city || 'Khulna, Bangladesh',
        bio: user.bio || 'Property Owner • Khulna, Bangladesh'
      });
      fetchProperties();
    }
  }, [user]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/properties');
      if (res.ok) {
        const data = await res.json();
        const owned = data.filter(p => p.owner?.email?.toLowerCase() === user.email?.toLowerCase());
        setProperties(
          owned.length > 0 ? owned : (user.email === 'owner@basamatch.com' ? data.slice(0, 2) : [])
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await updateProfile(editForm);
    if (res.success) {
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setIsEditing(false);
      }, 900);
    }
  };

  // Auth gate: Without log in/sign up, strictly no listing or viewing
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
              You must be signed in as a Property Owner to view and manage your owner profile and listings.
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

  const ownerName = user.name || 'Rahim Ahmed';
  const ownerInitial = ownerName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F8FFFF] pb-24">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 pt-8 space-y-8">
        
        {/* Banner Section matching 08_owner_profile.svg */}
        <div className="relative w-full rounded-[24px] bg-gradient-to-r from-[#C8F7F5] to-[#63D5DD] p-6 sm:p-10 shadow-md flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -top-12 -right-12 w-64 h-64 bg-white/20 rounded-full blur-2xl pointer-events-none" />

          {/* Left Avatar & Identity */}
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left z-10">
            {/* Circular Avatar */}
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-white shadow-lg flex items-center justify-center flex-shrink-0 border-4 border-white/60">
              <span className="text-5xl sm:text-6xl font-extrabold text-[#0B8996]">
                {ownerInitial}
              </span>
            </div>

            {/* Owner Details */}
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#073F49] tracking-tight leading-snug">
                {ownerName}
              </h1>
              <p className="text-[15px] font-medium text-[#073F49]/90">
                Property Owner • {user.city || 'Khulna, Bangladesh'}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[14px] text-[#073F49] font-medium pt-1">
                <ShieldCheck className="w-4 h-4 text-[#073F49]" />
                <span>Identity verified • Member since 2024</span>
              </div>
            </div>
          </div>

          {/* Right Action: Edit Profile Button */}
          <div className="z-10 flex-shrink-0">
            <button
              onClick={() => setIsEditing(true)}
              className="px-8 py-3 rounded-full border-2 border-[#0B8996] text-[#0B8996] bg-white/40 hover:bg-white hover:shadow-md font-bold text-[14px] transition-all"
            >
              Edit profile
            </button>
          </div>
        </div>

        {/* Content Grid: Left Overview Sidebar + Right Properties List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Owner overview (matching 08_owner_profile.svg) */}
          <div className="lg:col-span-4 bg-white rounded-[22px] p-7 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-6">
            <h2 className="text-[21px] font-extrabold text-[#073F49]">
              Owner overview
            </h2>

            {/* Stats Row */}
            <div className="grid grid-cols-2 gap-4 pb-2">
              <div className="space-y-1">
                <div className="text-[32px] font-extrabold text-[#0B8996] leading-none">
                  {properties.length}
                </div>
                <div className="text-[13px] text-[#5E8992] font-medium">
                  Active listings
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[32px] font-extrabold text-[#0B8996] leading-none">
                  {user.inquiriesCount ?? 0}
                </div>
                <div className="text-[13px] text-[#5E8992] font-medium">
                  Inquiries
                </div>
              </div>
            </div>

            {/* Response Rate Bar */}
            <div className="space-y-2 pt-2 border-t border-[#F0F7F8]">
              <div className="flex justify-between items-center text-[14px] font-semibold text-[#073F49]">
                <span>Response rate</span>
                <span className="text-[#0B8996] font-bold">92%</span>
              </div>
              <div className="w-full h-2.5 bg-[#D9F0F0] rounded-full overflow-hidden">
                <div className="h-full bg-[#0B8996] rounded-full" style={{ width: '92%' }} />
              </div>
            </div>

            {/* Owner Tools Links */}
            <div className="space-y-3 pt-4 border-t border-[#F0F7F8]">
              <div className="text-[14px] font-bold text-[#073F49]">
                Owner tools
              </div>
              <div className="space-y-2">
                <button
                  onClick={() => onNavigate('list-property')}
                  className="w-full flex items-center gap-2.5 text-left text-[14px] font-medium text-[#0B8996] hover:text-[#075E67] hover:bg-[#F4FFFF] p-2 rounded-xl transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add new property</span>
                </button>
                <button
                  onClick={() => onNavigate('owner-dashboard')}
                  className="w-full flex items-center gap-2.5 text-left text-[14px] font-medium text-[#0B8996] hover:text-[#075E67] hover:bg-[#F4FFFF] p-2 rounded-xl transition-all"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Manage listings</span>
                </button>
                <button
                  onClick={() => onNavigate('owner-dashboard')}
                  className="w-full flex items-center gap-2.5 text-left text-[14px] font-medium text-[#0B8996] hover:text-[#075E67] hover:bg-[#F4FFFF] p-2 rounded-xl transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>View messages</span>
                </button>
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full flex items-center gap-2.5 text-left text-[14px] font-medium text-[#0B8996] hover:text-[#075E67] hover:bg-[#F4FFFF] p-2 rounded-xl transition-all"
                >
                  <Settings className="w-4 h-4" />
                  <span>Account settings</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: My properties (matching 08_owner_profile.svg) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[27px] font-extrabold text-[#073F49] tracking-tight">
                My properties
              </h2>
              <button
                onClick={() => onNavigate('list-property')}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B8996] text-white font-bold text-xs hover:bg-[#075E67] transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Property
              </button>
            </div>

            {/* Properties Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[1, 2].map(i => (
                  <div key={i} className="h-64 rounded-[18px] bg-white border border-[#D9EEEE] animate-pulse" />
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-[18px] border border-[#D9EEEE] space-y-3">
                <p className="text-sm font-bold text-[#073F49]">No properties listed yet.</p>
                <button
                  onClick={() => onNavigate('list-property')}
                  className="px-5 py-2.5 rounded-full bg-[#0B8996] text-white text-xs font-bold hover:bg-[#075E67]"
                >
                  ＋ Add Property
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {properties.map((prop) => (
                  <div
                    key={prop.id}
                    onClick={() => onSelectProperty && onSelectProperty(prop.id)}
                    className="group cursor-pointer bg-white rounded-[18px] p-4 shadow-md shadow-[#073F49]/5 border border-[#D9EEEE] hover:border-[#0B8996] hover:shadow-xl transition-all flex flex-col"
                  >
                    <div className="w-full h-36 rounded-[14px] bg-[#B8EFF1] flex items-center justify-center relative overflow-hidden group-hover:scale-[1.01] transition-transform">
                      {prop.photos && prop.photos.length > 0 ? (
                        <img src={prop.photos[0]} alt={prop.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-40 p-3">
                          <HouseIllustration className="w-full h-auto drop-shadow-sm" />
                        </div>
                      )}
                    </div>

                    <div className="p-2 pt-3 flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <h3 className="text-[17px] font-extrabold text-[#073F49] group-hover:text-[#0B8996] transition-colors leading-snug truncate">
                          {prop.title}
                        </h3>
                        <p className="text-[12px] text-[#5E8992] pt-1 font-medium truncate">
                          {prop.location} • Active • {prop.bedrooms} Bed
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
        </div>

      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#D9EEEE] relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setIsEditing(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-[#5E8992] hover:bg-[#F4FFFF] hover:text-[#073F49]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-extrabold text-[#073F49] mb-4">
              Edit Owner Profile
            </h3>

            {saveSuccess && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Profile updated successfully!</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  City / Location
                </label>
                <input
                  type="text"
                  value={editForm.city}
                  onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                  placeholder="e.g. Khulna, Bangladesh"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                  placeholder="+880 1700-000000"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Bio / Details
                </label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                  placeholder="Tell tenants about your rental properties..."
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-2.5 rounded-full border border-[#D9EEEE] text-[#5E8992] font-bold text-sm hover:bg-[#F8FFFF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#0B8996] text-white font-bold text-sm hover:bg-[#075E67] shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

