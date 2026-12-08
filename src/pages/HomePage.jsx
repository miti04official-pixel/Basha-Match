import React, { useState, useEffect } from 'react';
import HouseIllustration from '../components/HouseIllustration';
import { useAuth } from '../context/AuthContext';
import { Search, ArrowRight, ShieldCheck, Lock, LogIn, UserPlus } from 'lucide-react';

export default function HomePage({ onNavigate, onSelectProperty, onSearchApartments }) {
  const { user, authFetch, quickLoginAsDemo } = useAuth();
  const [popularProperties, setPopularProperties] = useState([]);
  const [location, setLocation] = useState('All Khulna');
  const [propertyType, setPropertyType] = useState('All Types');
  const [monthlyRent, setMonthlyRent] = useState('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setPopularProperties([]);
      return;
    }

    setLoading(true);
    authFetch('/api/properties')
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then(data => {
        setPopularProperties(data.slice(0, 3));
      })
      .catch(err => {
        console.warn('Could not load properties:', err.message);
        setPopularProperties([]);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!user) {
      onNavigate('sign-in');
      return;
    }
    onSearchApartments({
      location: location === 'All Khulna' ? '' : location,
      type: propertyType === 'All Types' ? '' : propertyType,
      rentRange: monthlyRent
    });
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with Vibrant Gradient */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#C8F7F5] via-[#A8EFF0] to-[#63D5DD] pt-12 pb-24 px-6 sm:px-12">
        {/* Soft Decorative Ambient Circles */}
        <div className="absolute top-10 left-10 w-96 h-96 bg-white/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-20 right-10 w-96 h-96 bg-white/30 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Headlines & Search Form */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#073F49] tracking-tight leading-[1.15]">
                  Find a place you'll <br />
                  love to call <span className="text-[#0B8996]">home.</span>
                </h1>
                <p className="text-lg sm:text-[17px] text-[#5E8992] font-medium max-w-xl">
                  Discover comfortable apartments and homes that match your lifestyle.
                </p>
              </div>

              {/* Search Card Container */}
              <form 
                onSubmit={handleSearchSubmit}
                className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xl shadow-[#0B8996]/15 border border-[#D9EEEE] max-w-3xl"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Location field */}
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                      LOCATION
                    </label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full bg-[#F9FFFF] border border-[#CBE7E9] rounded-xl px-3.5 py-3 text-[14px] font-semibold text-[#073F49] focus:outline-none focus:ring-2 focus:ring-[#0B8996] focus:border-transparent transition-all"
                    >
                      <option value="All Khulna">All Locations</option>
                      <option value="Khulna City">Khulna City</option>
                      <option value="Sonadanga">Sonadanga</option>
                      <option value="Khalishpur">Khalishpur</option>
                      <option value="Boyra">Boyra</option>
                      <option value="Nirala">Nirala</option>
                      <option value="Moylapota">Moylapota</option>
                    </select>
                  </div>

                  {/* Property Type field */}
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                      PROPERTY TYPE
                    </label>
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="w-full bg-[#F9FFFF] border border-[#CBE7E9] rounded-xl px-3.5 py-3 text-[14px] font-semibold text-[#073F49] focus:outline-none focus:ring-2 focus:ring-[#0B8996] focus:border-transparent transition-all"
                    >
                      <option value="Apartment">Apartment</option>
                      <option value="Family House">Family House</option>
                      <option value="Bachelor Flat">Bachelor Flat</option>
                      <option value="Studio">Studio</option>
                      <option value="All Types">All Types</option>
                    </select>
                  </div>

                  {/* Monthly Rent field */}
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                      MONTHLY RENT
                    </label>
                    <select
                      value={monthlyRent}
                      onChange={(e) => setMonthlyRent(e.target.value)}
                      className="w-full bg-[#F9FFFF] border border-[#CBE7E9] rounded-xl px-3.5 py-3 text-[14px] font-semibold text-[#073F49] focus:outline-none focus:ring-2 focus:ring-[#0B8996] focus:border-transparent transition-all"
                    >
                      <option value="all">Any Budget</option>
                      <option value="0-50000">৳0 – ৳50,000</option>
                      <option value="0-8000">Under ৳8,000</option>
                      <option value="8000-15000">৳8,000 – ৳15,000</option>
                      <option value="15000-50000">৳15,000 & Above</option>
                    </select>
                  </div>
                </div>

                {/* Search Button */}
                <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  {!user && (
                    <span className="text-xs text-[#0B8996] font-semibold flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" />
                      Sign in required to view listings & search results
                    </span>
                  )}
                  <button
                    type="submit"
                    className="w-full sm:w-auto ml-auto px-8 py-3.5 bg-[#0B8996] hover:bg-[#08737E] active:scale-95 text-white font-bold text-[14px] rounded-full shadow-lg shadow-[#0B8996]/25 transition-all flex items-center justify-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>Search</span>
                  </button>
                </div>
              </form>

              {/* Value proposition badges */}
              <div className="flex flex-wrap items-center gap-6 pt-3 text-[14px] font-semibold text-[#073F49]">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#0B8996] font-bold">✓</span>
                  <span>Verified listings</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#0B8996] font-bold">✓</span>
                  <span>No hidden fees</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#0B8996] font-bold">✓</span>
                  <span>Easy viewing</span>
                </div>
              </div>
            </div>

            {/* Right Column: Hero House Illustration */}
            <div className="lg:col-span-5 flex justify-center items-center">
              <div className="w-full max-w-md lg:max-w-none transform hover:scale-105 transition-transform duration-300 drop-shadow-2xl">
                <HouseIllustration className="w-full h-auto drop-shadow-xl" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Apartments Section */}
      <section className="py-16 px-6 sm:px-12 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="text-3xl font-extrabold text-[#073F49]">
                Popular apartments
              </h2>
              <p className="text-[15px] text-[#5E8992] mt-1">
                Hand-picked homes ready for you to explore.
              </p>
            </div>
            
            <button
              onClick={() => onNavigate(user ? 'apartments' : 'sign-in')}
              className="group flex items-center gap-1.5 text-[14px] font-bold text-[#0B8996] hover:text-[#075E67] transition-colors"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* If NOT logged in: No listing allowed! Display member-only locked gate */}
          {!user ? (
            <div className="relative rounded-3xl bg-gradient-to-br from-[#F4FFFF] via-white to-[#E6FAFA] border-2 border-dashed border-[#CBE7E9] p-8 sm:p-14 text-center overflow-hidden shadow-sm">
              <div className="max-w-xl mx-auto space-y-5 relative z-10">
                <div className="w-16 h-16 rounded-full bg-[#E6FAFA] border border-[#0B8996]/30 text-[#0B8996] mx-auto flex items-center justify-center shadow-md">
                  <Lock className="w-8 h-8" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#073F49]">
                    Apartment Listings Are Member-Only
                  </h3>
                  <p className="text-[15px] text-[#5E8992] leading-relaxed">
                    Please <strong className="text-[#073F49]">Sign In</strong> or <strong className="text-[#073F49]">Create an Account</strong> to view verified apartments, rental rates, and property details in Khulna.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <button
                    onClick={() => onNavigate('sign-in')}
                    className="px-8 py-3.5 rounded-full bg-[#0B8996] hover:bg-[#08737E] text-white font-bold text-[14px] shadow-lg shadow-[#0B8996]/20 transition-all flex items-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </button>

                  <button
                    onClick={() => onNavigate('sign-up')}
                    className="px-8 py-3.5 rounded-full border-2 border-[#0B8996] text-[#0B8996] hover:bg-[#0B8996] hover:text-white font-bold text-[14px] transition-all flex items-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    Create Free Account
                  </button>
                </div>

                <div className="pt-3">
                  <button
                    onClick={() => quickLoginAsDemo('renter')}
                    className="text-xs font-bold text-[#5E8992] hover:text-[#0B8996] underline"
                  >
                    Instant Demo Login (Tenant)
                  </button>
                </div>
              </div>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-72 rounded-2xl bg-[#F8FFFF] border border-[#D9EEEE] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {popularProperties.map((prop) => (
                <div
                  key={prop.id}
                  onClick={() => onSelectProperty(prop.id)}
                  className="group bg-white rounded-2xl p-5 border border-[#D9EEEE] hover:border-[#0B8996] hover:shadow-xl hover:shadow-[#0B8996]/10 transition-all cursor-pointer flex flex-col"
                >
                  {/* Card Visual Banner with Uploaded Photo or House Illustration */}
                  <div className="w-full h-44 rounded-xl bg-[#B8EFF1] overflow-hidden flex items-center justify-center relative group-hover:bg-[#a5e9ec] transition-colors">
                    {prop.photos && prop.photos.length > 0 ? (
                      <img
                        src={prop.photos[0]}
                        alt={prop.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="p-4 w-full h-full flex items-center justify-center">
                        <HouseIllustration className="w-3/4 h-3/4 drop-shadow-sm group-hover:scale-105 transition-transform" />
                      </div>
                    )}
                    <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-[11px] font-bold text-[#0B8996] shadow-sm flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      Verified
                    </span>
                  </div>

                  {/* Card Details */}
                  <div className="mt-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-[17px] font-extrabold text-[#073F49] group-hover:text-[#0B8996] transition-colors truncate">
                        {prop.title}
                      </h3>
                      <div className="text-[12px] text-[#5E8992] mt-1 flex items-center gap-2">
                        <span>{prop.location}</span>
                        <span>•</span>
                        <span>{prop.bedrooms} Bed</span>
                        <span>•</span>
                        <span>{prop.bathrooms} Bath</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#F0F7F8] flex items-center justify-between">
                      <div className="text-[17px] font-extrabold text-[#0B8996]">
                        ৳{prop.rent.toLocaleString()} <span className="text-[13px] font-medium text-[#5E8992]">/ month</span>
                      </div>
                      <span className="text-[13px] font-bold text-[#073F49] group-hover:text-[#0B8996] group-hover:translate-x-0.5 transition-all">
                        Details →
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
