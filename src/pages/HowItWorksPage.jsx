import React from 'react';
import { Search, MessageSquare, Key, ArrowRight } from 'lucide-react';

export default function HowItWorksPage({ onNavigate }) {
  const steps = [
    {
      num: 1,
      title: "Search homes",
      desc: "Set your location, budget and preferences to discover verified places in Khulna.",
      badge: "BasaMatch step 1"
    },
    {
      num: 2,
      title: "Connect & view",
      desc: "Message owners directly and request a scheduled viewing at your convenience.",
      badge: "BasaMatch step 2"
    },
    {
      num: 3,
      title: "Move with confidence",
      desc: "Choose your home with clear pricing, verified details, and no broker hassles.",
      badge: "BasaMatch step 3"
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8FFFF] py-12 px-6 sm:px-12">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header matching 04_how_it_works.svg */}
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-[42px] font-extrabold text-[#073F49] tracking-tight">
            How BasaMatch works
          </h1>
          <p className="text-[16px] text-[#5E8992]">
            A simple, transparent way to find or rent a home.
          </p>
        </div>

        {/* 3 Steps Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((s) => (
            <div
              key={s.num}
              className="bg-white rounded-[24px] p-8 border border-[#D9EEEE] shadow-xl shadow-[#0B8996]/5 space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#0B8996] text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-[#0B8996]/20">
                  {s.num}
                </div>
                <h3 className="text-[24px] font-extrabold text-[#073F49]">
                  {s.title}
                </h3>
                <p className="text-[14px] text-[#5E8992] leading-relaxed">
                  {s.desc}
                </p>
              </div>

              <div className="pt-4">
                <div className="h-14 bg-[#D9F8F8] rounded-2xl flex items-center justify-center text-[15px] font-bold text-[#0B8996]">
                  {s.badge}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Callout Banner for Owners matching 04_how_it_works.svg */}
        <div className="bg-gradient-to-r from-[#C8F7F5] via-[#A0EBEF] to-[#63D5DD] rounded-[24px] p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl shadow-[#0B8996]/15">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-2xl sm:text-[25px] font-extrabold text-[#073F49]">
              For property owners
            </h3>
            <p className="text-[14px] text-[#073F49]/90 font-medium">
              List your property, manage inquiries, and reach verified renters in Khulna.
            </p>
          </div>
          <button
            onClick={() => onNavigate('list-property')}
            className="px-8 py-3.5 bg-[#0B8996] hover:bg-[#075E67] text-white font-bold text-[14px] rounded-full shadow-lg shadow-[#0B8996]/25 transition-all flex-shrink-0"
          >
            List your property
          </button>
        </div>

      </div>
    </div>
  );
}

