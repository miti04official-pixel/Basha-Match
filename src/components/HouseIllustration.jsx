import React from 'react';

export default function HouseIllustration({ className = "w-full h-full", opacity = 1 }) {
  return (
    <svg 
      viewBox="0 0 360 320" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ opacity }}
    >
      {/* House Body */}
      <rect x="30" y="105" width="300" height="190" rx="8" fill="#F5FFFF"/>
      
      {/* Roof */}
      <path d="M0 112L180 0L360 112Z" fill="#0B8996"/>
      <path d="M30 112L180 20L330 112" fill="none" stroke="#073F49" strokeWidth="8" opacity="0.35"/>
      
      {/* Door */}
      <rect x="160" y="184" width="42" height="111" fill="#CDEFF0"/>
      <circle cx="191" cy="239" r="3" fill="#073F49"/>
      
      {/* Left Window */}
      <rect x="70" y="145" width="54" height="54" fill="#71D8DE"/>
      <path d="M97 145V199M70 172H124" stroke="#EFFFFF" strokeWidth="4"/>
      
      {/* Right Window */}
      <rect x="236" y="145" width="54" height="54" fill="#71D8DE"/>
      <path d="M263 145V199M236 172H290" stroke="#EFFFFF" strokeWidth="4"/>
      
      {/* Grass base */}
      <path d="M25 295Q180 240 335 295V320H25Z" fill="#53B9A8"/>
      
      {/* Bushes / Trees */}
      <circle cx="55" cy="280" r="33" fill="#2EA47C"/>
      <circle cx="90" cy="270" r="28" fill="#36B78B"/>
      <circle cx="305" cy="280" r="33" fill="#2EA47C"/>
      <circle cx="280" cy="270" r="27" fill="#36B78B"/>
    </svg>
  );
}

