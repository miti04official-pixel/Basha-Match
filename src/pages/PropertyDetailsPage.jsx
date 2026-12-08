import React, { useState, useEffect } from 'react';
import HouseIllustration from '../components/HouseIllustration';
import { useAuth } from '../context/AuthContext';
import { 
  ChevronLeft,
  ChevronRight,
  ShieldCheck, 
  Phone, 
  Heart,
  Lock,
  LogIn,
  UserPlus
} from 'lucide-react';

export default function PropertyDetailsPage({ propertyId, onBack, onNavigate }) {
  const { user, authFetch, quickLoginAsDemo, toggleSaveProperty } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [viewingModalOpen, setViewingModalOpen] = useState(false);
  const [viewingDate, setViewingDate] = useState('2026-11-01');
  const [viewingTime, setViewingTime] = useState('11:00 AM');
  const [contactPhone, setContactPhone] = useState('');
  const [viewingSubmitted, setViewingSubmitted] = useState(false);
  const [viewingSuccess, setViewingSuccess] = useState('');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  useEffect(() => {
    setActivePhotoIdx(0);
    setSaved(Boolean(user?.savedProperties?.includes(propertyId)));
    setContactPhone(user?.phone || '+880 1712-345678');
    if (!propertyId || !user) {
      setProperty(null);
      return;
    }

    setLoading(true);
    authFetch(`/api/properties/${propertyId}`)
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then(data => {
        setProperty(data);
      })
      .catch(err => {
        console.warn('Error fetching property details:', err.message);
        setProperty(null);
      })
      .finally(() => setLoading(false));
  }, [propertyId, user]);

  // If NOT logged in: No viewing of the apartment!
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8FFFF] py-12 px-6 sm:px-12 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white rounded-3xl p-8 sm:p-12 border border-[#D9EEEE] shadow-xl text-center space-y-6">
          <div className="relative w-24 h-24 mx-auto rounded-full bg-[#E6FAFA] flex items-center justify-center shadow-inner">
            <Lock className="w-12 h-12 text-[#0B8996]" />
            <div className="absolute -bottom-1 -right-1 bg-[#073F49] text-white p-1.5 rounded-full shadow-md">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#073F49]">
              Sign In to View Property Details
            </h1>
            <p className="text-[15px] text-[#5E8992] leading-relaxed">
              Viewing apartment details, specifications, owner contact information, and requesting visits requires an active account.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => onNavigate('sign-in')}
              className="flex-1 py-3.5 rounded-full bg-[#0B8996] hover:bg-[#08737E] active:scale-95 text-white font-bold text-[14px] shadow-lg shadow-[#0B8996]/20 transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
            <button
              onClick={() => onNavigate('sign-up')}
              className="flex-1 py-3.5 rounded-full border-2 border-[#0B8996] text-[#0B8996] hover:bg-[#0B8996] hover:text-white font-bold text-[14px] transition-all flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              Create Account
            </button>
          </div>

          <div className="pt-2 border-t border-[#F0F7F8] flex items-center justify-between text-xs font-semibold">
            <button
              onClick={onBack}
              className="text-[#5E8992] hover:text-[#073F49] flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <button
              onClick={() => quickLoginAsDemo('renter')}
              className="text-[#0B8996] hover:underline"
            >
              Quick Test: Sign in as Demo Tenant
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="h-8 w-64 bg-gray-200 rounded animate-pulse mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 h-[510px] bg-[#B8EFF1]/50 rounded-3xl animate-pulse" />
          <div className="lg:col-span-4 h-[510px] bg-white rounded-3xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#073F49]">Property Not Found</h2>
        <button
          onClick={onBack}
          className="mt-4 px-6 py-2.5 rounded-full bg-[#0B8996] text-white font-bold"
        >
          Back to Apartments
        </button>
      </div>
    );
  }

  const handleToggleSave = async () => {
    const res = await toggleSaveProperty(property.id);
    if (res.success) {
      setSaved(res.isSaved);
    }
  };

  const handleRequestViewing = async (e) => {
    e.preventDefault();
    setViewingSubmitted(true);
    setViewingSuccess('');
    try {
      const res = await authFetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property.id,
          propertyTitle: property.title,
          type: 'viewing',
          viewingDate,
          viewingTime,
          phone: contactPhone,
          message: `Viewing requested for ${viewingDate} at ${viewingTime}`
        })
      });
      if (!res.ok) throw new Error('Failed to submit viewing request.');
      setViewingSuccess(`Viewing request submitted for ${viewingDate} at ${viewingTime}!`);
      setTimeout(() => {
        setViewingModalOpen(false);
        setViewingSubmitted(false);
        setViewingSuccess('');
      }, 1000);
    } catch (err) {
      console.warn('Inquiry post error', err);
      setViewingSubmitted(false);
      alert(err.message || 'Could not submit viewing request.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FFFF] py-8 sm:py-12 px-6 sm:px-12">
      <div className="max-w-7xl mx-auto">
        
        {/* Breadcrumb Navigation matching 03_property_details.svg */}
        <nav className="flex items-center gap-2 text-[14px] font-semibold text-[#0B8996] mb-6">
          <button 
            onClick={onBack}
            className="hover:underline flex items-center gap-1 text-[#5E8992] hover:text-[#0B8996]"
          >
            <ChevronLeft className="w-4 h-4" />
            Apartments
          </button>
          <span className="text-[#9AB5B9]">/</span>
          <span className="text-[#5E8992]">{property.location}</span>
          <span className="text-[#9AB5B9]">/</span>
          <span className="text-[#0B8996] font-bold truncate max-w-xs sm:max-w-md">
            {property.title}
          </span>
        </nav>

        {/* Main Grid: Left Banner (820px) + Right Details Card (450px) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Large Visual Banner Card & Photo Gallery */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            <div className="bg-[#B8EFF1] rounded-3xl shadow-xl shadow-[#0B8996]/10 flex flex-col items-center justify-center min-h-[460px] sm:min-h-[510px] relative overflow-hidden group">
              <div className="absolute top-6 left-6 z-10 flex items-center gap-2 flex-wrap">
                <span className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-[#0B8996] shadow-sm flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Verified BasaMatch Listing
                </span>
                <span className="bg-[#073F49] text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                  Available: {property.availableFrom}
                </span>
              </div>

              {property.photos && property.photos.length > 0 ? (
                <>
                  <img
                    src={property.photos[activePhotoIdx] || property.photos[0]}
                    alt={`${property.title} photo ${activePhotoIdx + 1}`}
                    className="w-full h-[460px] sm:h-[510px] object-cover"
                  />
                  {property.photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setActivePhotoIdx((activePhotoIdx - 1 + property.photos.length) % property.photos.length)}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#073F49] shadow-lg flex items-center justify-center transition-all"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePhotoIdx((activePhotoIdx + 1) % property.photos.length)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#073F49] shadow-lg flex items-center justify-center transition-all"
                        aria-label="Next photo"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </>
              ) : (
                <div className="p-8 sm:p-12 w-full max-w-lg transform group-hover:scale-105 transition-transform duration-300 drop-shadow-xl">
                  <HouseIllustration className="w-full h-auto drop-shadow-lg" />
                </div>
              )}

              <div className="absolute bottom-6 left-6 right-6 z-10 flex items-center justify-between text-xs text-[#073F49] bg-white/85 backdrop-blur-sm px-4 py-2 rounded-xl shadow-sm">
                <span className="font-semibold">{property.fullLocation}</span>
                <span className="font-bold text-[#0B8996]">
                  {property.propertyType}
                  {property.photos && property.photos.length > 0 ? ` • ${activePhotoIdx + 1}/${property.photos.length}` : ''}
                </span>
              </div>
            </div>

            {property.photos && property.photos.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {property.photos.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`w-24 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                      idx === activePhotoIdx
                        ? 'border-[#0B8996] ring-2 ring-[#0B8996]/30'
                        : 'border-[#D9EEEE] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Property Details Card matching 03_property_details.svg */}
          <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-3xl p-7 border border-[#D9EEEE] shadow-xl shadow-[#0B8996]/5 space-y-6">
            
            {/* Title & Stats */}
            <div>
              <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#073F49] leading-tight">
                {property.title}
              </h1>
              <p className="text-[14px] text-[#5E8992] mt-1.5 font-medium">
                {property.location} • {property.bedrooms} Bed • {property.bathrooms} Bath • {property.size}
              </p>
            </div>

            {/* Monthly Rent */}
            <div className="pt-2 pb-1 border-y border-[#F0F7F8]">
              <div className="text-[28px] font-extrabold text-[#0B8996]">
                ৳{property.rent.toLocaleString()} <span className="text-[15px] font-medium text-[#5E8992]">/ month</span>
              </div>
            </div>

            {/* Trust Checkmarks matching 03_property_details.svg */}
            <div className="space-y-2 text-[14px] text-[#073F49] font-medium">
              <div className="flex items-center gap-2">
                <span className="text-[#0B8996] font-bold">✓</span>
                <span>Verified owner</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#0B8996] font-bold">✓</span>
                <span>No hidden fees</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#0B8996] font-bold">✓</span>
                <span>Viewing available</span>
              </div>
            </div>

            {/* Action Buttons: Request viewing & Save home */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setViewingModalOpen(true)}
                className="flex-1 py-3 px-5 rounded-full bg-[#0B8996] hover:bg-[#08737E] active:scale-95 text-white font-bold text-[14px] shadow-lg shadow-[#0B8996]/20 transition-all text-center"
              >
                Request viewing
              </button>
              
              <button
                onClick={handleToggleSave}
                className={`py-3 px-5 rounded-full font-bold text-[14px] transition-all flex items-center justify-center gap-1.5 border ${
                  saved
                    ? 'bg-rose-50 border-rose-300 text-rose-600'
                    : 'border-[#0B8996] text-[#0B8996] hover:bg-[#E6FAFA]'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-rose-600' : ''}`} />
                <span>{saved ? 'Saved' : 'Save home'}</span>
              </button>
            </div>

            {/* About this home section */}
            <div className="pt-3 border-t border-[#F0F7F8] space-y-2">
              <h3 className="text-[15px] font-bold text-[#073F49]">
                About this home
              </h3>
              <p className="text-[13px] text-[#5E8992] leading-relaxed">
                {property.description}
              </p>
            </div>

            {/* Owner Contact Info Box */}
            {property.owner && (
              <div className="bg-[#F9FFFF] p-4 rounded-2xl border border-[#CBE7E9] space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5E8992]">
                  Listed by Owner
                </div>
                <div className="font-bold text-[14px] text-[#073F49]">
                  {property.owner.name}
                </div>
                <div className="text-[13px] text-[#0B8996] flex items-center gap-2 font-medium">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{property.owner.phone}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Amenities Section matching 03_property_details.svg */}
        <section className="mt-14 pt-8 border-t border-[#D9EEEE]">
          <h2 className="text-2xl sm:text-[27px] font-extrabold text-[#073F49] mb-6">
            Amenities
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Parking card */}
            <div className="bg-white rounded-2xl p-5 border border-[#DCEFF0] shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#D9F8F8] flex items-center justify-center text-[#0B8996] font-bold text-lg">
                ✓
              </div>
              <div>
                <div className="text-[15px] font-bold text-[#073F49]">Parking</div>
                <div className="text-[12px] text-[#5E8992]">{property.details?.parking || 'Covered parking'}</div>
              </div>
            </div>

            {/* Wifi card */}
            <div className="bg-white rounded-2xl p-5 border border-[#DCEFF0] shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#D9F8F8] flex items-center justify-center text-[#0B8996] font-bold text-lg">
                ✓
              </div>
              <div>
                <div className="text-[15px] font-bold text-[#073F49]">Wifi</div>
                <div className="text-[12px] text-[#5E8992]">{property.details?.wifi || 'High-speed internet'}</div>
              </div>
            </div>

            {/* Kitchen card */}
            <div className="bg-white rounded-2xl p-5 border border-[#DCEFF0] shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#D9F8F8] flex items-center justify-center text-[#0B8996] font-bold text-lg">
                ✓
              </div>
              <div>
                <div className="text-[15px] font-bold text-[#073F49]">Kitchen</div>
                <div className="text-[12px] text-[#5E8992]">{property.details?.kitchen || 'Modern kitchen'}</div>
              </div>
            </div>

            {/* Security card */}
            <div className="bg-white rounded-2xl p-5 border border-[#DCEFF0] shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#D9F8F8] flex items-center justify-center text-[#0B8996] font-bold text-lg">
                ✓
              </div>
              <div>
                <div className="text-[15px] font-bold text-[#073F49]">Security</div>
                <div className="text-[12px] text-[#5E8992]">{property.details?.security || '24/7 security'}</div>
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* Viewing Request Modal */}
      {viewingModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#073F49]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#D9EEEE] space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div>
              <h3 className="text-2xl font-bold text-[#073F49]">Request a Viewing</h3>
              <p className="text-sm text-[#5E8992] mt-1">
                Schedule a visit for <strong className="text-[#073F49]">{property.title}</strong>
              </p>
            </div>

            <form onSubmit={handleRequestViewing} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#073F49] uppercase">Preferred Date</label>
                <input
                  type="date"
                  value={viewingDate}
                  onChange={(e) => setViewingDate(e.target.value)}
                  className="w-full bg-[#F9FFFF] border border-[#CBE7E9] rounded-xl px-4 py-3 text-sm font-semibold text-[#073F49] focus:outline-none focus:ring-2 focus:ring-[#0B8996]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#073F49] uppercase">Preferred Time</label>
                <select
                  value={viewingTime}
                  onChange={(e) => setViewingTime(e.target.value)}
                  className="w-full bg-[#F9FFFF] border border-[#CBE7E9] rounded-xl px-4 py-3 text-sm font-semibold text-[#073F49] focus:outline-none focus:ring-2 focus:ring-[#0B8996]"
                >
                  <option value="10:00 AM">10:00 AM - 11:00 AM</option>
                  <option value="11:00 AM">11:00 AM - 12:00 PM</option>
                  <option value="03:00 PM">03:00 PM - 04:00 PM</option>
                  <option value="05:00 PM">05:00 PM - 06:00 PM</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#073F49] uppercase">Your Contact Phone</label>
                <input
                  type="tel"
                  placeholder="+880 1700-000000"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full bg-[#F9FFFF] border border-[#CBE7E9] rounded-xl px-4 py-3 text-sm font-semibold text-[#073F49] focus:outline-none focus:ring-2 focus:ring-[#0B8996]"
                  required
                />
              </div>

              {viewingSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  {viewingSuccess}
                </div>
              )}

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setViewingModalOpen(false)}
                  className="flex-1 py-3 rounded-full border border-[#CBE7E9] text-[#5E8992] font-bold text-sm hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={viewingSubmitted}
                  className="flex-1 py-3 rounded-full bg-[#0B8996] text-white font-bold text-sm hover:bg-[#08737E] shadow-md shadow-[#0B8996]/20"
                >
                  {viewingSubmitted ? 'Submitting...' : 'Confirm Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
