import React, { useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ApartmentsPage from './pages/ApartmentsPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import ListYourPropertyPage from './pages/ListYourPropertyPage';
import HowItWorksPage from './pages/HowItWorksPage';
import AboutPage from './pages/AboutPage';
import OwnerProfilePage from './pages/OwnerProfilePage';
import RenterProfilePage from './pages/RenterProfilePage';
import OwnerDashboardPage from './pages/OwnerDashboardPage';
import RenterDashboardPage from './pages/RenterDashboardPage';
import { useAuth } from './context/AuthContext';

export default function App() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedPropertyId, setSelectedPropertyId] = useState('1');
  const [searchFilters, setSearchFilters] = useState({});

  const navigate = (page) => {
    if (page === 'apartments') {
      setSearchFilters({});
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProperty = (id) => {
    setSelectedPropertyId(id);
    navigate('property-details');
  };

  const handleSearchFromHome = (filters) => {
    setSearchFilters(filters);
    setCurrentPage('apartments');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Strict auth gate: until the user signs in or signs up, only the auth
  // pages are reachable. No navbar, no listings, no property data.
  if (!user) {
    return currentPage === 'sign-up'
      ? <SignUpPage onNavigate={navigate} />
      : <SignInPage onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans text-[#073F49] selection:bg-[#0B8996] selection:text-white bg-[#F8FFFF]">
      {/* Top Navigation Bar */}
      <Navbar currentPage={currentPage} onNavigate={navigate} />

      {/* Main Page Content */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage 
            onNavigate={navigate} 
            onSelectProperty={handleSelectProperty}
            onSearchApartments={handleSearchFromHome}
          />
        )}

        {currentPage === 'apartments' && (
          <ApartmentsPage 
            onSelectProperty={handleSelectProperty} 
            initialFilters={searchFilters}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'property-details' && (
          <PropertyDetailsPage 
            propertyId={selectedPropertyId} 
            onBack={() => navigate('apartments')}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'sign-in' && (
          <SignInPage onNavigate={navigate} />
        )}

        {currentPage === 'sign-up' && (
          <SignUpPage onNavigate={navigate} />
        )}

        {currentPage === 'list-property' && (
          <ListYourPropertyPage onNavigate={navigate} />
        )}

        {currentPage === 'how-it-works' && (
          <HowItWorksPage onNavigate={navigate} />
        )}

        {currentPage === 'about' && (
          <AboutPage onNavigate={navigate} />
        )}

        {/* Owner Profile (08_owner_profile.svg) */}
        {(currentPage === 'owner-profile' || (currentPage === 'profile' && user?.role === 'owner')) && (
          <OwnerProfilePage 
            onNavigate={navigate} 
            onSelectProperty={handleSelectProperty} 
          />
        )}

        {/* Renter Profile (09_renter_profile.svg) */}
        {(currentPage === 'renter-profile' || (currentPage === 'profile' && user?.role !== 'owner')) && (
          <RenterProfilePage 
            onNavigate={navigate} 
            onSelectProperty={handleSelectProperty} 
          />
        )}

        {/* Owner Dashboard (10_owner_dashboard.svg) */}
        {(currentPage === 'owner-dashboard' || (currentPage === 'dashboard' && user?.role === 'owner')) && (
          <OwnerDashboardPage 
            onNavigate={navigate} 
            onSelectProperty={handleSelectProperty} 
          />
        )}

        {/* Renter Dashboard (11_renter_dashboard.svg) */}
        {(currentPage === 'renter-dashboard' || (currentPage === 'dashboard' && user?.role !== 'owner')) && (
          <RenterDashboardPage 
            onNavigate={navigate} 
            onSelectProperty={handleSelectProperty} 
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#D9EEEE] py-8 px-6 sm:px-12 text-center text-sm text-[#5E8992]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button 
            onClick={() => navigate('home')}
            className="font-extrabold text-lg text-[#073F49] hover:text-[#0B8996] transition-colors"
          >
            Basa<span className="text-[#0B8996]">Match</span>
          </button>
          <div className="text-xs">
            © 2026 BasaMatch. House Rental & Property Matching Platform • Khulna, Bangladesh.
          </div>
          <div className="flex gap-4 text-xs font-semibold text-[#073F49]">
            <a href="#how" onClick={(e) => { e.preventDefault(); navigate('how-it-works'); }} className="hover:text-[#0B8996]">How It Works</a>
            <a href="#about" onClick={(e) => { e.preventDefault(); navigate('about'); }} className="hover:text-[#0B8996]">About</a>
            <a href="#apartments" onClick={(e) => { e.preventDefault(); navigate('apartments'); }} className="hover:text-[#0B8996]">Apartments</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
