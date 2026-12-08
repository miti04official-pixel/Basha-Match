import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, LogOut, Menu, X, Home, Building, PlusCircle, LayoutDashboard, UserCheck } from 'lucide-react';

export default function Navbar({ currentPage, onNavigate }) {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'apartments', label: 'Apartments' },
    { id: 'how-it-works', label: 'How it works' },
    { id: 'about', label: 'About' },
  ];

  const handleNav = (page) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  };

  const dashboardPage = user?.role === 'owner' ? 'owner-dashboard' : 'renter-dashboard';
  const profilePage = user?.role === 'owner' ? 'owner-profile' : 'renter-profile';

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#D9EEEE]/60 px-6 sm:px-12 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo matching 01_home.svg */}
        <button 
          onClick={() => handleNav('home')}
          className="flex items-center gap-2 group text-left focus:outline-none"
        >
          <span className="text-[26px] sm:text-[28px] font-extrabold tracking-tight text-[#073F49] group-hover:text-[#0B8996] transition-colors">
            Basa<span className="text-[#0B8996]">Match</span>
          </span>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`text-[15px] font-semibold transition-colors relative py-1 ${
                  isActive 
                    ? 'text-[#0B8996]' 
                    : 'text-[#073F49] hover:text-[#0B8996]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-[#0B8996] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          {/* List Your Property Button */}
          <button
            onClick={() => handleNav('list-property')}
            className={`px-5 py-2.5 rounded-full text-[14px] font-bold text-white transition-all shadow-sm ${
              currentPage === 'list-property'
                ? 'bg-[#075E67] ring-2 ring-[#0B8996]/30'
                : 'bg-[#0B8996] hover:bg-[#08737E] hover:shadow-md'
            }`}
          >
            List Your Property
          </button>

          {/* User Auth Profile / Sign In Pill */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-[#F4FFFF] border border-[#CBE7E9] hover:border-[#0B8996] transition-all"
                title={user.email}
              >
                <div className="w-8 h-8 rounded-full bg-[#0B8996] text-white flex items-center justify-center font-bold text-xs shadow-inner">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="text-left hidden lg:block">
                  <div className="text-[13px] font-bold text-[#073F49] leading-tight truncate max-w-[110px]">
                    {user.name.split(' ')[0]}
                  </div>
                  <div className="text-[10px] uppercase font-semibold text-[#5E8992] tracking-wider">
                    {user.role}
                  </div>
                </div>
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-[#D9EEEE] py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-3 border-b border-[#F0F7F8]">
                    <div className="font-bold text-[14px] text-[#073F49] truncate">{user.name}</div>
                    <div className="text-[12px] text-[#5E8992] truncate">{user.email}</div>
                    <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#E6FAFA] text-[#0B8996] uppercase">
                      {user.role} Account
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => handleNav(dashboardPage)}
                      className={`w-full text-left px-4 py-2 text-[13px] hover:bg-[#F4FFFF] flex items-center gap-2.5 font-medium ${
                        currentPage === dashboardPage ? 'text-[#0B8996] font-bold bg-[#F4FFFF]' : 'text-[#073F49]'
                      }`}
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#0B8996]" />
                      <span>{user.role === 'owner' ? 'Owner Dashboard' : 'Renter Dashboard'}</span>
                    </button>

                    <button
                      onClick={() => handleNav(profilePage)}
                      className={`w-full text-left px-4 py-2 text-[13px] hover:bg-[#F4FFFF] flex items-center gap-2.5 font-medium ${
                        currentPage === profilePage ? 'text-[#0B8996] font-bold bg-[#F4FFFF]' : 'text-[#073F49]'
                      }`}
                    >
                      <UserCheck className="w-4 h-4 text-[#0B8996]" />
                      <span>{user.role === 'owner' ? 'Owner Profile' : 'Renter Profile'}</span>
                    </button>

                    <button
                      onClick={() => handleNav('apartments')}
                      className="w-full text-left px-4 py-2 text-[13px] text-[#073F49] hover:bg-[#F4FFFF] flex items-center gap-2.5 font-medium"
                    >
                      <Building className="w-4 h-4 text-[#0B8996]" />
                      <span>Browse Apartments</span>
                    </button>

                    <button
                      onClick={() => handleNav('list-property')}
                      className="w-full text-left px-4 py-2 text-[13px] text-[#073F49] hover:bg-[#F4FFFF] flex items-center gap-2.5 font-medium"
                    >
                      <PlusCircle className="w-4 h-4 text-[#0B8996]" />
                      <span>List a Property</span>
                    </button>
                  </div>

                  <div className="border-t border-[#F0F7F8] pt-1">
                    <button
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-[13px] text-red-600 hover:bg-red-50 flex items-center gap-2.5 font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleNav('sign-in')}
                className="w-10 h-10 rounded-full bg-[#F4FFFF] border border-[#CBE7E9] flex items-center justify-center text-[#0B8996] hover:bg-[#0B8996] hover:text-white hover:border-[#0B8996] transition-all shadow-sm"
                title="Sign In"
              >
                <span className="text-lg leading-none">♙</span>
              </button>
              <button
                onClick={() => handleNav('sign-in')}
                className="text-[14px] font-bold text-[#073F49] hover:text-[#0B8996] px-2 py-1"
              >
                Sign In
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-[#073F49] hover:bg-[#F4FFFF]"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#D9EEEE] pt-4 pb-6 mt-3 space-y-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left px-4 py-2.5 rounded-xl font-bold text-[15px] ${
                currentPage === item.id ? 'bg-[#E6FAFA] text-[#0B8996]' : 'text-[#073F49]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => handleNav('list-property')}
            className="w-full text-center py-3 rounded-full bg-[#0B8996] text-white font-bold text-[14px]"
          >
            List Your Property
          </button>
          {user ? (
            <div className="pt-3 border-t border-[#D9EEEE] space-y-2 px-2">
              <div className="px-2">
                <div className="font-bold text-[14px]">{user.name}</div>
                <div className="text-[12px] text-[#5E8992]">{user.email} ({user.role})</div>
              </div>
              <button
                onClick={() => handleNav(dashboardPage)}
                className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#0B8996] hover:bg-[#F4FFFF]"
              >
                {user.role === 'owner' ? 'Owner Dashboard' : 'Renter Dashboard'}
              </button>
              <button
                onClick={() => handleNav(profilePage)}
                className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#0B8996] hover:bg-[#F4FFFF]"
              >
                {user.role === 'owner' ? 'Owner Profile' : 'Renter Profile'}
              </button>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-2 flex gap-2">
              <button
                onClick={() => handleNav('sign-in')}
                className="flex-1 py-2.5 rounded-full border border-[#0B8996] text-[#0B8996] font-bold text-sm"
              >
                Sign In
              </button>
              <button
                onClick={() => handleNav('sign-up')}
                className="flex-1 py-2.5 rounded-full bg-[#0B8996] text-white font-bold text-sm"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
