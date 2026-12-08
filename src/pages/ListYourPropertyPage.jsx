import React, { useState, useRef } from 'react';
import HouseIllustration from '../components/HouseIllustration';
import { useAuth } from '../context/AuthContext';
import { Lock, LogIn, UserPlus, ImagePlus, ArrowLeft, ShieldCheck, X } from 'lucide-react';

function compressImageFile(file, maxWidth = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ListYourPropertyPage({ onNavigate }) {
  const { user, authFetch, quickLoginAsDemo } = useAuth();
  const fileInputRef = useRef(null);
  const [title, setTitle] = useState('Bright 2 bedroom apartment');
  const [location, setLocation] = useState('Sonadanga, Khulna');
  const [propertyType, setPropertyType] = useState('Apartment');
  const [rent, setRent] = useState('12,000');
  const [bedrooms, setBedrooms] = useState('2');
  const [bathrooms, setBathrooms] = useState('2');
  const [size, setSize] = useState('1,100 sq ft');
  const [available, setAvailable] = useState('01 Oct 2026');
  const [photos, setPhotos] = useState([]);
  const [processingPhotos, setProcessingPhotos] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [published, setPublished] = useState(false);

  const handlePhotoFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(
      f => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)
    );
    if (files.length === 0) {
      setPhotoError('Please choose valid JPG, PNG, or WebP image files.');
      return;
    }

    const remainingSlots = 10 - photos.length;
    if (remainingSlots <= 0) {
      setPhotoError('Maximum of 10 photos reached.');
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);
    setPhotoError(files.length > remainingSlots ? `Only ${remainingSlots} more photo(s) can be added (max 10).` : '');
    setProcessingPhotos(true);

    try {
      const compressed = await Promise.all(filesToProcess.map(f => compressImageFile(f)));
      setPhotos(prev => [...prev, ...compressed]);
    } catch (err) {
      setPhotoError(err.message || 'Could not process one or more photos.');
    } finally {
      setProcessingPhotos(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemovePhoto = (indexToRemove) => {
    setPhotos(prev => prev.filter((_, idx) => idx !== indexToRemove));
    setPhotoError('');
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!user) {
      onNavigate('sign-in');
      return;
    }
    if (processingPhotos) return;

    setSubmitError('');
    setSubmitSuccess('');
    setPublished(true);
    try {
      const cleanRent = parseInt(String(rent).replace(/[^0-9]/g, ''), 10) || 12000;
      const res = await authFetch('/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          location,
          propertyType,
          rent: cleanRent,
          bedrooms: parseInt(bedrooms, 10) || 2,
          bathrooms: parseInt(bathrooms, 10) || 2,
          size,
          availableFrom: available,
          photos,
          description: `Spacious ${propertyType} in ${location}. Features high quality finishes and excellent natural light.`
        })
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { error: rawText || `Server error (${res.status})` };
      }

      if (!res.ok) {
        throw new Error(data.error || `Failed to publish property (HTTP ${res.status})`);
      }

      setSubmitSuccess('Listing published successfully! Redirecting to apartments...');
      setTimeout(() => {
        setPublished(false);
        onNavigate('apartments');
      }, 700);
    } catch (err) {
      console.error('Publish error:', err);
      setPublished(false);
      setSubmitError(err.message || 'Could not publish listing. Please make sure the server is running and try again.');
    }
  };

  // If NOT logged in: Cannot list properties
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
              Sign In to List Your Property
            </h1>
            <p className="text-[15px] text-[#5E8992] leading-relaxed">
              To publish rental listings and connect with verified renters in Khulna, please log in with your property owner account or register for free.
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
              Register as Owner
            </button>
          </div>

          <div className="pt-2 border-t border-[#F0F7F8]">
            <button
              onClick={() => quickLoginAsDemo('owner')}
              className="text-xs font-bold text-[#5E8992] hover:text-[#0B8996] underline"
            >
              Quick Test: Sign in as Demo Property Owner
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FFFF] py-8 sm:py-12 px-6 sm:px-12">
      <div className="max-w-7xl mx-auto">
        
        {/* Page Header matching 07_list_your_property.svg */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => onNavigate('home')}
              className="text-xs font-bold text-[#5E8992] hover:text-[#0B8996] flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </button>
          </div>
          <h1 className="text-3xl sm:text-[40px] font-extrabold text-[#073F49] tracking-tight leading-tight">
            List your property
          </h1>
          <p className="text-[15px] text-[#5E8992] mt-1">
            Reach renters looking for a place in your area.
          </p>
        </div>

        {/* Layout matching 07_list_your_property.svg: Left Form (840px) + Right Preview (420px) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Property Details Form Card */}
          <div className="lg:col-span-7 xl:col-span-8 bg-white rounded-[24px] p-6 sm:p-10 border border-[#D9EEEE] shadow-xl shadow-[#0B8996]/5">
            <h2 className="text-[22px] font-extrabold text-[#073F49] mb-6">
              Property details
            </h2>

            <form onSubmit={handlePublish} className="space-y-6">
              
              {/* Row 1: Title and Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                    Property title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Bright 2 bedroom apartment"
                    className="w-full h-[52px] bg-[#F9FFFF] border border-[#CBE7E9] focus:border-[#0B8996] focus:ring-2 focus:ring-[#0B8996]/20 rounded-xl px-4 text-[14px] text-[#073F49] placeholder:text-[#9AB5B9] focus:outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Sonadanga, Khulna"
                    className="w-full h-[52px] bg-[#F9FFFF] border border-[#CBE7E9] focus:border-[#0B8996] focus:ring-2 focus:ring-[#0B8996]/20 rounded-xl px-4 text-[14px] text-[#073F49] placeholder:text-[#9AB5B9] focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Row 2: Property Type and Monthly Rent */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                    Property type
                  </label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full h-[52px] bg-[#F9FFFF] border border-[#CBE7E9] focus:border-[#0B8996] focus:ring-2 focus:ring-[#0B8996]/20 rounded-xl px-4 text-[14px] text-[#073F49] font-medium focus:outline-none transition-all"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="Family House">Family House</option>
                    <option value="Bachelor Flat">Bachelor Flat</option>
                    <option value="Studio">Studio</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                    Monthly rent
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[14px] font-bold text-[#0B8996]">
                      ৳
                    </span>
                    <input
                      type="text"
                      value={rent}
                      onChange={(e) => setRent(e.target.value)}
                      placeholder="12,000"
                      className="w-full h-[52px] bg-[#F9FFFF] border border-[#CBE7E9] focus:border-[#0B8996] focus:ring-2 focus:ring-[#0B8996]/20 rounded-xl pl-9 pr-4 text-[14px] text-[#073F49] placeholder:text-[#9AB5B9] focus:outline-none transition-all font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Row 3: 4 Specific specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                    Bedrooms
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    placeholder="2"
                    className="w-full h-[52px] bg-[#F9FFFF] border border-[#CBE7E9] focus:border-[#0B8996] rounded-xl px-4 text-[14px] text-[#073F49] focus:outline-none font-semibold text-center"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                    Bathrooms
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    placeholder="2"
                    className="w-full h-[52px] bg-[#F9FFFF] border border-[#CBE7E9] focus:border-[#0B8996] rounded-xl px-4 text-[14px] text-[#073F49] focus:outline-none font-semibold text-center"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                    Size
                  </label>
                  <input
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="1,100 sq ft"
                    className="w-full h-[52px] bg-[#F9FFFF] border border-[#CBE7E9] focus:border-[#0B8996] rounded-xl px-3 text-[14px] text-[#073F49] focus:outline-none font-semibold text-center"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                    Available
                  </label>
                  <input
                    type="text"
                    value={available}
                    onChange={(e) => setAvailable(e.target.value)}
                    placeholder="01 Oct 2026"
                    className="w-full h-[52px] bg-[#F9FFFF] border border-[#CBE7E9] focus:border-[#0B8996] rounded-xl px-3 text-[14px] text-[#073F49] focus:outline-none font-semibold text-center"
                  />
                </div>
              </div>

              {/* Photos upload area matching 07_list_your_property.svg */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-bold text-[#073F49] uppercase tracking-wider block">
                    Photos
                  </label>
                  <span className="text-[12px] font-semibold text-[#5E8992]">
                    {photos.length} / 10 photos
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/*"
                  multiple
                  onChange={(e) => handlePhotoFiles(e.target.files)}
                  className="sr-only"
                  id="property-photos-input"
                />

                <label
                  htmlFor="property-photos-input"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handlePhotoFiles(e.dataTransfer.files);
                  }}
                  className={`w-full h-[120px] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-4 cursor-pointer group transition-colors ${
                    isDragging
                      ? 'bg-[#E6FAFA] border-[#0B8996]'
                      : 'bg-[#F3FCFC] border-[#CBE7E9] hover:border-[#0B8996]'
                  }`}
                >
                  <div className="text-[17px] font-bold text-[#0B8996] group-hover:scale-105 transition-transform flex items-center gap-2">
                    <ImagePlus className="w-5 h-5" />
                    <span>{processingPhotos ? 'Processing photos...' : '＋ Add property photos'}</span>
                  </div>
                  <div className="text-[12px] text-[#5E8992] mt-1">
                    Click or drag & drop JPG, PNG, WebP • Up to 10 photos
                  </div>
                </label>

                {photoError && (
                  <p className="text-xs font-semibold text-red-600">{photoError}</p>
                )}

                {photos.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-1">
                    {photos.map((src, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-square rounded-xl overflow-hidden border border-[#CBE7E9] bg-white shadow-sm group"
                      >
                        <img
                          src={src}
                          alt={`Property photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute bottom-1.5 left-1.5 bg-[#0B8996] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                            Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          title="Remove photo"
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#073F49]/80 hover:bg-red-600 text-white flex items-center justify-center transition-colors shadow"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {submitError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                  {submitError}
                </div>
              )}
              {submitSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
                  {submitSuccess}
                </div>
              )}

              {/* Submit Button */}
              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={published || processingPhotos}
                  className="w-full sm:w-[210px] h-[52px] rounded-full bg-[#0B8996] hover:bg-[#08737E] disabled:opacity-60 active:scale-95 text-white font-bold text-[14px] shadow-lg shadow-[#0B8996]/25 transition-all flex items-center justify-center"
                >
                  {published ? 'Publishing...' : processingPhotos ? 'Processing...' : 'Publish listing'}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Listing Preview Card matching 07_list_your_property.svg */}
          <div className="lg:col-span-5 xl:col-span-4 bg-gradient-to-br from-[#C8F7F5] via-[#A0EBEF] to-[#63D5DD] rounded-[24px] p-7 shadow-xl shadow-[#0B8996]/15 border border-white/60 space-y-5">
            <h2 className="text-[22px] font-extrabold text-[#073F49]">
              Listing preview
            </h2>

            {/* Preview Visual Canvas with Uploaded Photo or House Illustration */}
            <div className="w-full h-[220px] rounded-[18px] bg-[#B8EFF1] flex items-center justify-center relative overflow-hidden shadow-sm">
              {photos.length > 0 ? (
                <img
                  src={photos[0]}
                  alt={title || 'Property preview'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="p-4 w-full h-full flex items-center justify-center">
                  <HouseIllustration className="w-4/5 h-4/5 drop-shadow-md" />
                </div>
              )}
              <span className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-0.5 rounded-full text-[11px] font-bold text-[#0B8996]">
                {propertyType}
              </span>
              {photos.length > 0 && (
                <span className="absolute bottom-3 right-3 bg-[#073F49]/85 backdrop-blur-sm px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white">
                  1 / {photos.length} photos
                </span>
              )}
            </div>

            {/* Preview Metadata - Dynamically linked to inputs */}
            <div className="bg-white/70 backdrop-blur-md rounded-2xl p-5 border border-white space-y-3">
              <h3 className="text-[20px] font-extrabold text-[#073F49] truncate">
                {title || 'Your property title'}
              </h3>
              
              <p className="text-[13px] text-[#5E8992] font-semibold">
                {location || 'Location'} • {bedrooms || '2'} Beds • {bathrooms || '2'} Baths
              </p>

              <div className="text-[23px] font-extrabold text-[#0B8996] pt-1">
                ৳{rent || '12,000'} <span className="text-[13px] font-medium text-[#5E8992]">/ month</span>
              </div>

              <div className="pt-2 border-t border-[#D9EEEE] flex items-center gap-1.5 text-[14px] text-[#073F49] font-semibold">
                <span className="text-[#0B8996] font-bold">✓</span>
                <span>Verified listing</span>
              </div>
            </div>

            <p className="text-xs text-[#073F49]/70 text-center font-medium">
              This is how your advertisement will appear on the BasaMatch search results.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
