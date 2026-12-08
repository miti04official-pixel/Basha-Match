import React, { useState, useEffect } from 'react';
import HouseIllustration from '../components/HouseIllustration';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock, Edit3, X, CheckCircle2, Bookmark, SlidersHorizontal, Heart } from 'lucide-react';

export default function RenterProfilePage({ onNavigate, onSelectProperty }) {
  const { user, authFetch, updateProfile, toggleSaveProperty } = useAuth();
  const [savedHomes, setSavedHomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isUpdatingPrefs, setIsUpdatingPrefs] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    city: '',
    bio: ''
  });

  const [prefsForm, setPrefsForm] = useState({
    location: 'Khulna City',
    budget: '৳6,000 – ৳15,000 / month',
    property: 'Apartment • 2+ bedrooms',
    amenities: 'Parking • Balcony • Wifi'
  });

  const [saveSuccess, setSaveSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || 'Sadia Rahman',
        phone: user.phone || '+880 1711-223344',
        city: user.city || 'Khulna, Bangladesh',
        bio: user.bio || 'Looking for a 2 bedroom home'
      });

      if (user.preferences) {
        setPrefsForm({
          location: user.preferences.location || 'Khulna City',
          budget: user.preferences.budget || '৳6,000 – ৳15,000 / month',
          property: user.preferences.property || 'Apartment • 2+ bedrooms',
          amenities: user.preferences.amenities || 'Parking • Balcony • Wifi'
        });
      }

      fetchSavedHomes();
    }
  }, [user]);

  const fetchSavedHomes = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/user/saved-properties');
      if (res.ok) {
        const data = await res.json();
        setSavedHomes(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await updateProfile(profileForm);
    if (res.success) {
      setSaveSuccess('Profile updated successfully!');
      setTimeout(() => {
        setSaveSuccess('');
        setIsEditingProfile(false);
      }, 800);
    }
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    const res = await updateProfile({ preferences: prefsForm });
    if (res.success) {
      setSaveSuccess('Preferences updated successfully!');
      setTimeout(() => {
        setSaveSuccess('');
        setIsUpdatingPrefs(false);
      }, 800);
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
              Please sign in to view your renter profile, saved homes, and preferences.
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

  const renterName = user.name || 'Sadia Rahman';
  const renterInitial = renterName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F8FFFF] pb-24">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 pt-8 space-y-8">
        
        {/* Banner Section matching 09_renter_profile.svg */}
        <div className="relative w-full rounded-[24px] bg-gradient-to-r from-[#C8F7F5] to-[#63D5DD] p-6 sm:p-10 shadow-md flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -top-12 -right-12 w-64 h-64 bg-white/20 rounded-full blur-2xl pointer-events-none" />

          {/* Left Avatar & Identity */}
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left z-10">
            {/* Circular Avatar with Initial 'S' or User Initial */}
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-white shadow-lg flex items-center justify-center flex-shrink-0 border-4 border-white/60">
              <span className="text-5xl sm:text-6xl font-extrabold text-[#0B8996]">
                {renterInitial}
              </span>
            </div>

            {/* Renter Details */}
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#073F49] tracking-tight leading-snug">
                {renterName}
              </h1>
              <p className="text-[15px] font-medium text-[#073F49]/90">
                Renter • {user.city || 'Khulna, Bangladesh'}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[14px] text-[#073F49] font-medium pt-1">
                <ShieldCheck className="w-4 h-4 text-[#073F49]" />
                <span>Profile verified • {user.bio || 'Looking for a 2 bedroom home'}</span>
              </div>
            </div>
          </div>

          {/* Right Action: Edit Profile Button */}
          <div className="z-10 flex-shrink-0">
            <button
              onClick={() => setIsEditingProfile(true)}
              className="px-8 py-3 rounded-full border-2 border-[#0B8996] text-[#0B8996] bg-white/40 hover:bg-white hover:shadow-md font-bold text-[14px] transition-all"
            >
              Edit profile
            </button>
          </div>
        </div>

        {/* Content Grid: Left Preferences Card + Right Saved Homes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: My preferences (matching 09_renter_profile.svg) */}
          <div className="lg:col-span-4 bg-white rounded-[22px] p-7 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-6">
            <h2 className="text-[21px] font-extrabold text-[#073F49]">
              My preferences
            </h2>

            <div className="space-y-4">
              <div>
                <div className="text-[12px] font-bold text-[#5E8992] tracking-wider uppercase mb-1">
                  LOCATION
                </div>
                <div className="text-[15px] font-semibold text-[#073F49]">
                  {prefsForm.location}
                </div>
              </div>

              <div>
                <div className="text-[12px] font-bold text-[#5E8992] tracking-wider uppercase mb-1">
                  BUDGET
                </div>
                <div className="text-[15px] font-semibold text-[#073F49]">
                  {prefsForm.budget}
                </div>
              </div>

              <div>
                <div className="text-[12px] font-bold text-[#5E8992] tracking-wider uppercase mb-1">
                  PROPERTY
                </div>
                <div className="text-[15px] font-semibold text-[#073F49]">
                  {prefsForm.property}
                </div>
              </div>

              <div>
                <div className="text-[12px] font-bold text-[#5E8992] tracking-wider uppercase mb-1">
                  AMENITIES
                </div>
                <div className="text-[15px] font-semibold text-[#073F49]">
                  {prefsForm.amenities}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setIsUpdatingPrefs(true)}
                className="w-full py-3 rounded-full border-2 border-[#0B8996] text-[#0B8996] hover:bg-[#F4FFFF] font-bold text-[14px] transition-all text-center"
              >
                Update preferences
              </button>
            </div>
          </div>

          {/* Right Column: Saved homes (matching 09_renter_profile.svg) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[27px] font-extrabold text-[#073F49] tracking-tight">
                Saved homes
              </h2>
              <button
                onClick={() => onNavigate('apartments')}
                className="text-sm font-bold text-[#0B8996] hover:underline"
              >
                Browse more
              </button>
            </div>

            {/* Saved Homes Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[1, 2].map(i => (
                  <div key={i} className="h-64 rounded-[18px] bg-white border border-[#D9EEEE] animate-pulse" />
                ))}
              </div>
            ) : savedHomes.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-[18px] border border-[#D9EEEE] space-y-3">
                <p className="text-sm font-bold text-[#073F49]">You haven&apos;t saved any homes yet.</p>
                <button
                  onClick={() => onNavigate('apartments')}
                  className="px-5 py-2.5 rounded-full bg-[#0B8996] text-white text-xs font-bold hover:bg-[#075E67]"
                >
                  Browse Apartments
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {savedHomes.map((prop) => (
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
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          const res = await toggleSaveProperty(prop.id);
                          if (res.success && !res.isSaved) {
                            setSavedHomes(prev => prev.filter(item => item.id !== prop.id));
                          }
                        }}
                        title="Remove from saved"
                        className="absolute top-2.5 right-2.5 p-1.5 bg-white/90 hover:bg-white rounded-full shadow-sm text-red-500"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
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
        </div>

      </div>

      {/* Edit Profile Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#D9EEEE] relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setIsEditingProfile(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-[#5E8992] hover:bg-[#F4FFFF] hover:text-[#073F49]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-extrabold text-[#073F49] mb-4">
              Edit Renter Profile
            </h3>

            {saveSuccess && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{saveSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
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
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Bio / Search note
                </label>
                <textarea
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                  placeholder="e.g. Looking for a 2 bedroom home near city center"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="flex-1 py-2.5 rounded-full border border-[#D9EEEE] text-[#5E8992] font-bold text-sm hover:bg-[#F8FFFF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#0B8996] text-white font-bold text-sm hover:bg-[#075E67] shadow-md"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Preferences Modal */}
      {isUpdatingPrefs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#D9EEEE] relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setIsUpdatingPrefs(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-[#5E8992] hover:bg-[#F4FFFF] hover:text-[#073F49]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-extrabold text-[#073F49] mb-4">
              Update Rental Preferences
            </h3>

            {saveSuccess && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{saveSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSavePreferences} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Preferred Location
                </label>
                <input
                  type="text"
                  value={prefsForm.location}
                  onChange={(e) => setPrefsForm({ ...prefsForm, location: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                  placeholder="e.g. Khulna City, Sonadanga, Boyra"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Monthly Budget Range
                </label>
                <input
                  type="text"
                  value={prefsForm.budget}
                  onChange={(e) => setPrefsForm({ ...prefsForm, budget: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                  placeholder="e.g. ৳6,000 – ৳15,000 / month"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Property Type & Bedrooms
                </label>
                <input
                  type="text"
                  value={prefsForm.property}
                  onChange={(e) => setPrefsForm({ ...prefsForm, property: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                  placeholder="e.g. Apartment • 2+ bedrooms"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#073F49] uppercase tracking-wider mb-1">
                  Required Amenities
                </label>
                <input
                  type="text"
                  value={prefsForm.amenities}
                  onChange={(e) => setPrefsForm({ ...prefsForm, amenities: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBE7E9] focus:outline-none focus:border-[#0B8996] text-sm"
                  placeholder="e.g. Parking • Balcony • Wifi"
                  required
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsUpdatingPrefs(false)}
                  className="flex-1 py-2.5 rounded-full border border-[#D9EEEE] text-[#5E8992] font-bold text-sm hover:bg-[#F8FFFF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#0B8996] text-white font-bold text-sm hover:bg-[#075E67] shadow-md"
                >
                  Save Preferences
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

