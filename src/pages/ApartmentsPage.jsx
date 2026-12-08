import React, { useState, useEffect } from 'react';
import HouseIllustration from '../components/HouseIllustration';
import { useAuth } from '../context/AuthContext';
import { SlidersHorizontal, ShieldCheck, Lock, LogIn, UserPlus } from 'lucide-react';

function parseRentRange(rentRange) {
  if (!rentRange || rentRange === 'all') {
    return { min: 0, max: 50000 };
  }
  const [minStr, maxStr] = String(rentRange).split('-');
  const min = parseInt(minStr, 10);
  const max = parseInt(maxStr, 10);
  return {
    min: Number.isNaN(min) ? 0 : min,
    max: Number.isNaN(max) ? 50000 : max,
  };
}

export default function ApartmentsPage({ onSelectProperty, onNavigate, initialFilters = {} }) {
  const { user, authFetch, quickLoginAsDemo } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);

  const initialRent = parseRentRange(initialFilters.rentRange);

  // Filter States - default to showing ALL listed properties
  const [location, setLocation] = useState(initialFilters.location || '');
  const [propertyType, setPropertyType] = useState(initialFilters.type || 'All');
  const [minRent, setMinRent] = useState(initialRent.min);
  const [maxRent, setMaxRent] = useState(initialRent.max);
  const [selectedBedroom, setSelectedBedroom] = useState('all');
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [sortBy, setSortBy] = useState('recommended');

  const fetchProperties = (override) => {
    if (!user) {
      setProperties([]);
      return;
    }

    const active = override || {
      location,
      propertyType,
      minRent,
      maxRent,
      selectedBedroom,
      selectedAmenities,
    };

    setLoading(true);
    const query = new URLSearchParams();
    if (active.location && active.location !== 'All' && active.location !== 'All Khulna') {
      query.append('location', active.location);
    }
    if (active.propertyType && active.propertyType !== 'All' && active.propertyType !== 'All Types') {
      query.append('type', active.propertyType);
    }
    if (active.minRent > 0) query.append('minRent', active.minRent);
    if (active.maxRent && active.maxRent < 50000) query.append('maxRent', active.maxRent);
    if (active.selectedBedroom && active.selectedBedroom !== 'all') {
      query.append('bedrooms', active.selectedBedroom);
    }
    (active.selectedAmenities || []).forEach(a => query.append('amenity', a));

    authFetch(`/api/properties?${query.toString()}`)
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then(data => {
        let sorted = [...data];
        if (sortBy === 'price-low') {
          sorted.sort((a, b) => a.rent - b.rent);
        } else if (sortBy === 'price-high') {
          sorted.sort((a, b) => b.rent - a.rent);
        } else if (sortBy === 'bedrooms') {
          sorted.sort((a, b) => b.bedrooms - a.bedrooms);
        }
        setProperties(sorted);
      })
      .catch(err => {
        console.warn('Failed to fetch properties:', err.message);
        setProperties([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const parsedRent = parseRentRange(initialFilters.rentRange);
    const next = {
      location: initialFilters.location || '',
      propertyType: initialFilters.type || 'All',
      minRent: parsedRent.min,
      maxRent: parsedRent.max,
      selectedBedroom: 'all',
      selectedAmenities: [],
    };
    setLocation(next.location);
    setPropertyType(next.propertyType);
    setMinRent(next.minRent);
    setMaxRent(next.maxRent);
    setSelectedBedroom(next.selectedBedroom);
    setSelectedAmenities(next.selectedAmenities);
    fetchProperties(next);
  }, [user, sortBy, initialFilters]);

  const handleApplyFilters = (e) => {
    e?.preventDefault();
    fetchProperties();
  };

  const handleResetFilters = () => {
    const cleared = {
      location: '',
      propertyType: 'All',
      minRent: 0,
      maxRent: 50000,
      selectedBedroom: 'all',
      selectedAmenities: [],
    };
    setLocation(cleared.location);
    setPropertyType(cleared.propertyType);
    setMinRent(cleared.minRent);
    setMaxRent(cleared.maxRent);
    setSelectedBedroom(cleared.selectedBedroom);
    setSelectedAmenities(cleared.selectedAmenities);
    fetchProperties(cleared);
  };

  const toggleAmenity = (amenity) => {
    setSelectedAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  // If NOT logged in: Block all listings and viewing!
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
              Sign In to View Apartments
            </h1>
            <p className="text-[15px] text-[#5E8992] leading-relaxed">
              Viewing apartment listings, details, and owner contacts is restricted to signed-in members. Please sign in or register to browse verified properties in Khulna.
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

          <div className="pt-2 border-t border-[#F0F7F8]">
            <button
              onClick={() => quickLoginAsDemo('renter')}
              className="text-xs font-bold text-[#5E8992] hover:text-[#0B8996] underline"
            >
              Quick Test: Sign in as Demo Tenant
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FFFF] py-8 sm:py-12 px-6 sm:px-12">
      <div className="max-w-7xl mx-auto">
        
        {/* Page Header matching 02_apartments.svg */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-[40px] font-extrabold text-[#073F49] tracking-tight leading-tight">
            Find your next home
          </h1>
          <p className="text-[15px] text-[#5E8992] mt-1">
            Browse verified apartments and houses that fit your budget.
          </p>
        </div>

        {/* Layout: Filters Sidebar (300px) + Apartments Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Filters Sidebar matching 02_apartments.svg */}
          <aside className="lg:col-span-4 bg-white rounded-2xl p-6 border border-[#D9EEEE] shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0F7F8]">
              <h2 className="text-[20px] font-extrabold text-[#073F49] flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-[#0B8996]" />
                Filters
              </h2>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[12px] font-bold text-[#0B8996] hover:underline"
              >
                Reset
              </button>
            </div>

            <form onSubmit={handleApplyFilters} className="space-y-5 mt-5">
              
              {/* Location Input (supports any neighborhood or area) */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                  Location
                </label>
                <input
                  type="text"
                  list="khulna-locations"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="All Locations (e.g. Sonadanga, Sibbari...)"
                  className="w-full bg-[#F9FFFF] border border-[#CBE7E9] rounded-xl px-3.5 py-3 text-[14px] font-semibold text-[#073F49] placeholder:text-[#9AB5B9] focus:outline-none focus:ring-2 focus:ring-[#0B8996]"
                />
                <datalist id="khulna-locations">
                  <option value="Khulna City" />
                  <option value="Sonadanga" />
                  <option value="Khalishpur" />
                  <option value="Boyra" />
                  <option value="Nirala" />
                  <option value="Moylapota" />
                  <option value="Sibbari" />
                  <option value="Tuth para" />
                </datalist>
              </div>

              {/* Property Type Input */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                  Property type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full bg-[#F9FFFF] border border-[#CBE7E9] rounded-xl px-3.5 py-3 text-[14px] font-semibold text-[#073F49] focus:outline-none focus:ring-2 focus:ring-[#0B8996]"
                >
                  <option value="All">All Types</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Family House">Family House</option>
                  <option value="Bachelor Flat">Bachelor Flat</option>
                  <option value="Studio">Studio</option>
                </select>
              </div>

              {/* Monthly Rent Range */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider">
                    Monthly rent
                  </label>
                  <span className="text-[13px] font-bold text-[#0B8996]">
                    ৳{minRent.toLocaleString()} – ৳{maxRent >= 50000 ? '50,000+' : maxRent.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="2000"
                    max="50000"
                    step="500"
                    value={maxRent}
                    onChange={(e) => setMaxRent(Number(e.target.value))}
                    className="w-full accent-[#0B8996] cursor-pointer"
                  />
                </div>
              </div>

              {/* Bedrooms selector pills: 1, 2, 3, 4+ matching 02_apartments.svg */}
              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                  Bedrooms
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { val: '1', label: '1' },
                    { val: '2', label: '2' },
                    { val: '3', label: '3' },
                    { val: '4+', label: '4+' },
                  ].map((item) => {
                    const isSelected = selectedBedroom === item.val;
                    return (
                      <button
                        key={item.val}
                        type="button"
                        onClick={() => setSelectedBedroom(isSelected ? 'all' : item.val)}
                        className={`h-10 rounded-full font-bold text-[14px] transition-all flex items-center justify-center border ${
                          isSelected
                            ? 'bg-[#0B8996] text-white border-[#0B8996] shadow-sm'
                            : 'bg-transparent text-[#0B8996] border-[#0B8996] hover:bg-[#E6FAFA]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Amenities checkboxes matching 02_apartments.svg */}
              <div className="space-y-2 pt-1">
                <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                  Amenities
                </label>
                <div className="space-y-2.5">
                  {['Parking', 'Balcony', 'Furnished'].map((item) => {
                    const checked = selectedAmenities.includes(item);
                    return (
                      <label 
                        key={item}
                        className="flex items-center gap-2.5 text-[14px] font-medium text-[#073F49] cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAmenity(item)}
                          className="w-4 h-4 rounded text-[#0B8996] focus:ring-[#0B8996] accent-[#0B8996]"
                        />
                        <span>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Apply Filters Button */}
              <button
                type="submit"
                className="w-full mt-4 py-3 bg-[#0B8996] hover:bg-[#08737E] active:scale-95 text-white font-bold text-[14px] rounded-full shadow-md shadow-[#0B8996]/20 transition-all text-center"
              >
                Apply filters
              </button>
            </form>
          </aside>

          {/* Right Main Column: Apartment Listing Grid */}
          <main className="lg:col-span-8 space-y-6">
            
            {/* Top Results Bar */}
            <div className="flex items-center justify-between pb-2 border-b border-[#D9EEEE]">
              <div className="text-[18px] font-bold text-[#073F49]">
                {properties.length} {properties.length === 1 ? 'home' : 'homes'} found
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[13px] text-[#5E8992]">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent text-[14px] font-semibold text-[#073F49] focus:outline-none cursor-pointer"
                >
                  <option value="recommended">Recommended ▾</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="bedrooms">Most Bedrooms</option>
                </select>
              </div>
            </div>

            {/* Grid of Apartment Cards */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="h-72 rounded-2xl bg-white border border-[#D9EEEE] animate-pulse" />
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-[#D9EEEE] p-8 space-y-4">
                <div>
                  <p className="text-lg font-bold text-[#073F49]">No apartments found matching your filters.</p>
                  <p className="text-sm text-[#5E8992] mt-1">Try broadening your search or resetting filters.</p>
                </div>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 rounded-full bg-[#0B8996] hover:bg-[#08737E] text-white font-bold text-sm transition-all"
                >
                  Show all properties
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((prop) => (
                  <div
                    key={prop.id}
                    onClick={() => onSelectProperty(prop.id)}
                    className="group bg-white rounded-2xl p-4 border border-[#D9EEEE] hover:border-[#0B8996] hover:shadow-xl hover:shadow-[#0B8996]/10 transition-all cursor-pointer flex flex-col"
                  >
                    {/* Visual Card Banner with Uploaded Photo or House Illustration */}
                    <div className="w-full h-36 rounded-xl bg-[#B8EFF1] overflow-hidden flex items-center justify-center relative group-hover:bg-[#a5e9ec] transition-colors">
                      {prop.photos && prop.photos.length > 0 ? (
                        <img
                          src={prop.photos[0]}
                          alt={prop.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="p-3 w-full h-full flex items-center justify-center">
                          <HouseIllustration className="w-3/4 h-3/4 drop-shadow-sm group-hover:scale-105 transition-transform" />
                        </div>
                      )}
                      <span className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full text-[10px] font-bold text-[#0B8996] shadow-sm flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Verified
                      </span>
                    </div>

                    {/* Card Content */}
                    <div className="mt-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-[16px] font-extrabold text-[#073F49] group-hover:text-[#0B8996] transition-colors truncate">
                          {prop.title}
                        </h3>
                        <div className="text-[12px] text-[#5E8992] mt-1">
                          {prop.location} • {prop.bedrooms} Bed • {prop.bathrooms} Bath
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#F0F7F8] flex items-center justify-between">
                        <div className="text-[16px] font-extrabold text-[#0B8996]">
                          ৳{prop.rent.toLocaleString()} <span className="text-[12px] font-medium text-[#5E8992]">/ month</span>
                        </div>
                        <span className="text-[12px] font-bold text-[#073F49] group-hover:text-[#0B8996]">
                          View →
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>

        </div>
      </div>
    </div>
  );
}
