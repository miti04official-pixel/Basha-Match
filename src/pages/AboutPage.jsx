import React from 'react';
import HouseIllustration from '../components/HouseIllustration';

export default function AboutPage() {
  const features = [
    {
      title: "Verified listings",
      desc: "We review property information to guarantee accurate photos and genuine owners."
    },
    {
      title: "Clear pricing",
      desc: "See monthly rent, service charges, and deposit requirements upfront with no hidden fees."
    },
    {
      title: "Local & simple",
      desc: "Built around real Khulna neighborhoods like Sonadanga, Boyra, Khalishpur, and Nirala."
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8FFFF] py-12 px-6 sm:px-12">
      <div className="max-w-7xl mx-auto space-y-14">
        
        {/* Top Hero Section matching 05_about.svg */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h1 className="text-3xl sm:text-[44px] font-extrabold text-[#073F49] tracking-tight leading-tight">
              A better way to find home.
            </h1>
            <p className="text-[17px] text-[#5E8992] leading-relaxed max-w-xl">
              BasaMatch connects people with comfortable homes and trusted property owners. Simple tools, local listings, and a clearer rental experience.
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-72 sm:w-80 h-72 sm:h-80 rounded-full bg-[#D9F8F8] flex items-center justify-center p-6 shadow-lg shadow-[#0B8996]/10">
              <HouseIllustration className="w-full h-auto drop-shadow-md" />
            </div>
          </div>
        </div>

        {/* Why BasaMatch section matching 05_about.svg */}
        <div className="space-y-6">
          <h2 className="text-2xl sm:text-[25px] font-extrabold text-[#073F49]">
            Why BasaMatch?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="bg-white rounded-[22px] p-7 border border-[#D9EEEE] shadow-xl shadow-[#0B8996]/5 space-y-4"
              >
                <div className="w-10 h-10 rounded-full bg-[#D9F8F8] flex items-center justify-center text-[#0B8996] font-bold text-lg">
                  ✓
                </div>
                <h3 className="text-[21px] font-extrabold text-[#073F49]">
                  {f.title}
                </h3>
                <p className="text-[14px] text-[#5E8992] leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Our Mission banner matching 05_about.svg */}
        <div className="bg-white rounded-[24px] p-8 sm:p-10 border border-[#DCEFF0] shadow-sm space-y-3">
          <h3 className="text-2xl sm:text-[23px] font-extrabold text-[#073F49]">
            Our mission
          </h3>
          <p className="text-[15px] text-[#5E8992] leading-relaxed">
            Make renting feel less stressful, more transparent, and easier for everyone.
          </p>
          <p className="text-[15px] text-[#5E8992] leading-relaxed">
            Whether you are finding your first apartment or managing multiple homes, BasaMatch provides verified data, modern searching tools, and direct connections without unnecessary broker fees.
          </p>
        </div>

      </div>
    </div>
  );
}

