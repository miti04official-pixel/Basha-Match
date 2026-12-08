import React, { useState, useEffect } from 'react';
import HouseIllustration from '../components/HouseIllustration';
import { useAuth } from '../context/AuthContext';
import { Lock, ArrowRight } from 'lucide-react';

export default function RenterDashboardPage({ onNavigate, onSelectProperty }) {
  const { user, authFetch } = useAuth();
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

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
        setProperties(await propsRes.json());
      }
      if (inqRes.ok) {
        setInquiries(await inqRes.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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
              You must sign in to access your rental dashboard, view scheduled visits, and browse personalized recommendations.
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

  const savedCount = user.savedProperties?.length || 0;
  const viewings = inquiries.filter(i => i.type === 'viewing');
  const repliedCount = inquiries.filter(i => Boolean(i.reply)).length;
  const recommendedList = properties.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F8FFFF] pb-24">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 pt-8 space-y-10">
        
        {/* Header section matching 11_renter_dashboard.svg */}
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-[36px] font-extrabold text-[#073F49] tracking-tight">
            My rental dashboard
          </h1>
          <p className="text-[14px] text-[#5E8992]">
            Keep track of saved homes, viewings and messages.
          </p>
        </div>

        {/* 4 Stat Cards Row matching 11_renter_dashboard.svg */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-[20px] p-6 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-1">
            <div className="text-[30px] font-extrabold text-[#0B8996] leading-tight">
              {savedCount}
            </div>
            <div className="text-[13px] text-[#5E8992] font-medium">
              Saved homes
            </div>
          </div>

          <div className="bg-white rounded-[20px] p-6 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-1">
            <div className="text-[30px] font-extrabold text-[#0B8996] leading-tight">
              {viewings.length}
            </div>
            <div className="text-[13px] text-[#5E8992] font-medium">
              Upcoming viewings
            </div>
          </div>

          <div className="bg-white rounded-[20px] p-6 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-1">
            <div className="text-[30px] font-extrabold text-[#0B8996] leading-tight">
              {repliedCount}
            </div>
            <div className="text-[13px] text-[#5E8992] font-medium">
              Owner replies
            </div>
          </div>

          <div className="bg-white rounded-[20px] p-6 shadow-lg shadow-[#073F49]/5 border border-[#D9EEEE] space-y-1">
            <div className="text-[30px] font-extrabold text-[#0B8996] leading-tight">
              {inquiries.length}
            </div>
            <div className="text-[13px] text-[#5E8992] font-medium">
              Total requests
            </div>
          </div>
        </div>

        {/* Section: Upcoming viewings matching 11_renter_dashboard.svg */}
        <div className="space-y-4">
          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#073F49]">
            Upcoming viewings
          </h2>

          {viewings.length === 0 ? (
            <div className="bg-white rounded-[18px] p-6 border border-[#DCEFF0] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-[#5E8992] font-medium">
                No viewing requests scheduled yet. Open any apartment to request a viewing!
              </p>
              <button
                onClick={() => onNavigate('apartments')}
                className="px-6 py-2.5 rounded-full border-2 border-[#0B8996] text-[#0B8996] hover:bg-[#F4FFFF] font-bold text-sm transition-all"
              >
                Browse Apartments
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {viewings.slice(0, 3).map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-[18px] p-4 sm:p-5 border border-[#DCEFF0] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="w-14 h-14 rounded-full bg-[#D9F8F8] flex items-center justify-center flex-shrink-0 text-[#0B8996] text-2xl font-bold">
                      ⌂
                    </div>
                    <div className="space-y-0.5">
                      <h3 className="text-[16px] font-extrabold text-[#073F49]">
                        {v.propertyTitle}
                      </h3>
                      <p className="text-[13px] text-[#5E8992] font-medium">
                        {v.viewingDate || 'Scheduled'} • {v.viewingTime || 'TBD'}
                        {v.reply ? ` • Owner: "${v.reply}"` : ''}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectProperty && onSelectProperty(v.propertyId || '1')}
                    className="w-full sm:w-auto px-8 py-3 rounded-full border-2 border-[#0B8996] text-[#0B8996] hover:bg-[#F4FFFF] font-bold text-[14px] transition-all text-center"
                  >
                    View details
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section: Recommended for you matching 11_renter_dashboard.svg */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#073F49]">
              Recommended for you
            </h2>
            <button
              onClick={() => onNavigate('apartments')}
              className="text-sm font-bold text-[#0B8996] hover:underline flex items-center gap-1"
            >
              <span>Explore all</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-64 rounded-[18px] bg-white border border-[#D9EEEE] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedList.map((prop) => (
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
  );
}
