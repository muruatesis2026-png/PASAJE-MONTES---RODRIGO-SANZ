/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ApartmentOverview } from './components/ApartmentOverview';
import { AmenitiesSection } from './components/AmenitiesSection';
import { BookingSystem } from './components/BookingSystem';
import { TariffsAndRules } from './components/TariffsAndRules';
import { LocationSection } from './components/LocationSection';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { BrochureModal } from './components/BrochureModal';
import { MyReservationsModal } from './components/MyReservationsModal';
import { GuestGuideModal } from './components/GuestGuideModal';
import { HostDashboardPage } from './components/HostDashboardPage';
import { INITIAL_RESERVATIONS, LODGING_INFO, DEPARTMENTS } from './data/lodgingData';
import { DepartmentId, Reservation } from './types';
import { api, HostSettings, DEFAULT_PROMO_BANNER, DEFAULT_COUPONS } from './services/api';
import { getAllUnavailableDates, checkRangeAvailability, formatDate } from './utils/dateUtils';

export default function App() {
  // Page Routing: 'public' or 'anfitrion'
  const [currentPage, setCurrentPage] = useState<'public' | 'anfitrion'>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      const search = window.location.search.toLowerCase();
      if (
        path.includes('/anfitrion') ||
        path.includes('/admin') ||
        search.includes('panel=anfitrion') ||
        search.includes('admin=true') ||
        search.includes('anfitrion') ||
        search.includes('admin')
      ) {
        return 'anfitrion';
      }
    }
    return 'public';
  });

  // Host settings state (includes blockedDates, baseNightPrice, promoBanner, coupons, etc.)
  const [hostSettings, setHostSettings] = useState<HostSettings>({
    baseNightPrice: 45000,
    hostPin: '2026',
    blockedDates: [],
    discountPercentage: 12,
    coupons: DEFAULT_COUPONS,
    promoBanner: DEFAULT_PROMO_BANNER,
    alertEmail: 'alojamientopasajemontes@gmail.com',
    alertEmailsEnabled: true,
    emailWebhookUrl: '',
  });

  // Persistent reservations database loaded from backend API
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS);

  // Reload data from server API
  const refreshAppData = async () => {
    try {
      const [resData, settData] = await Promise.all([
        api.getReservations(),
        api.getSettings(),
      ]);
      setReservations(resData);
      setHostSettings(settData);
    } catch (err) {
      console.error('Failed to load app data:', err);
    }
  };

  useEffect(() => {
    refreshAppData();

    // 1. Listen to custom database updates triggered on reservation/block changes
    const handleDbUpdate = () => {
      refreshAppData();
    };
    window.addEventListener('pasaje_montes_db_update', handleDbUpdate);

    // 2. Listen to cross-tab storage changes
    window.addEventListener('storage', handleDbUpdate);

    // 3. Listen to window focus & tab visibility changes
    const handleVisibility = () => {
      if (!document.hidden) {
        refreshAppData();
      }
    };
    window.addEventListener('focus', handleDbUpdate);
    document.addEventListener('visibilitychange', handleVisibility);

    // 4. Active live-sync polling (every 3 seconds) ensures instant updates across host & guests
    const interval = setInterval(refreshAppData, 3000);

    return () => {
      window.removeEventListener('pasaje_montes_db_update', handleDbUpdate);
      window.removeEventListener('storage', handleDbUpdate);
      window.removeEventListener('focus', handleDbUpdate);
      document.removeEventListener('visibilitychange', handleVisibility);
      clearInterval(interval);
    };
  }, [currentPage]);

  // Compute all unavailable dates (manually blocked + active reservations)
  const unavailableDates = getAllUnavailableDates(
    reservations,
    hostSettings.blockedDates
  );

  // Dates, department and guests breakdown state for public booking (empty dates by default)
  const [checkInDate, setCheckInDate] = useState<string>('');
  const [checkOutDate, setCheckOutDate] = useState<string>('');
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentId>('dpto1');
  const [adultsCount, setAdultsCount] = useState<number>(2);
  const [minorsCount, setMinorsCount] = useState<number>(0);
  const [infantsCount, setInfantsCount] = useState<number>(0);

  const currentDepartment = DEPARTMENTS.find((d) => d.id === selectedDepartment) || DEPARTMENTS[0];
  const guestsCount = Math.max(1, adultsCount + minorsCount + infantsCount);

  const handleDepartmentChange = (deptId: DepartmentId) => {
    setSelectedDepartment(deptId);
    const targetDept = DEPARTMENTS.find((d) => d.id === deptId) || DEPARTMENTS[0];
    const maxAllowed = targetDept.maxGuests;

    let nextAdults = Math.max(1, adultsCount);
    let nextMinors = Math.max(0, minorsCount);
    let nextInfants = Math.max(0, infantsCount);
    let total = nextAdults + nextMinors + nextInfants;

    if (total > maxAllowed) {
      let excess = total - maxAllowed;
      const infantDrop = Math.min(nextInfants, excess);
      nextInfants -= infantDrop;
      excess -= infantDrop;

      if (excess > 0) {
        const minorDrop = Math.min(nextMinors, excess);
        nextMinors -= minorDrop;
        excess -= minorDrop;
      }

      if (excess > 0) {
        nextAdults = Math.max(1, nextAdults - excess);
      }

      setAdultsCount(nextAdults);
      setMinorsCount(nextMinors);
      setInfantsCount(nextInfants);
    }
  };

  const handleUpdateGuestsBreakdown = (next: {
    adults?: number;
    minors?: number;
    infants?: number;
  }) => {
    const maxAllowed = currentDepartment.maxGuests;
    const candidateAdults = Math.max(1, next.adults ?? adultsCount);
    const candidateMinors = Math.max(0, next.minors ?? minorsCount);
    const candidateInfants = Math.max(0, next.infants ?? infantsCount);

    if (candidateAdults + candidateMinors + candidateInfants <= maxAllowed) {
      setAdultsCount(candidateAdults);
      setMinorsCount(candidateMinors);
      setInfantsCount(candidateInfants);
    }
  };

  // Gallery photo selection & department filter sync
  const [selectedGalleryPhotoId, setSelectedGalleryPhotoId] = useState<string | null>(null);
  const [activeGalleryDept, setActiveGalleryDept] = useState<'all' | DepartmentId>('all');

  const handleViewDepartmentPhotos = (deptId: DepartmentId) => {
    setActiveGalleryDept(deptId);
    const galleryEl = document.getElementById('galeria');
    if (galleryEl) {
      galleryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Modals for public users
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);
  const [isMyBookingOpen, setIsMyBookingOpen] = useState(false);
  const [isGuestGuideOpen, setIsGuestGuideOpen] = useState(false);

  // Listen to browser navigation (back/forward)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      const search = window.location.search.toLowerCase();
      if (
        path.includes('/anfitrion') ||
        path.includes('/admin') ||
        search.includes('panel=anfitrion') ||
        search.includes('admin=true') ||
        search.includes('anfitrion') ||
        search.includes('admin')
      ) {
        setCurrentPage('anfitrion');
      } else {
        setCurrentPage('public');
      }
      refreshAppData();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (page: 'public' | 'anfitrion') => {
    setCurrentPage(page);
    const newPath = page === 'anfitrion' ? '/anfitrion' : '/';
    window.history.pushState({}, '', newPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    refreshAppData();
  };

  const handleReservationCreated = (newRes: Reservation) => {
    setReservations((prev) => [newRes, ...prev]);
  };

  const scrollToBooking = () => {
    const bookingEl = document.getElementById('reservas');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // 1. DEDICATED PRIVATE HOST PAGE (Invisible to normal public visitors)
  if (currentPage === 'anfitrion') {
    return <HostDashboardPage onBackToPublicSite={() => navigateTo('public')} />;
  }

  // 2. PUBLIC WEBSITE FOR GUESTS & VISITORS
  return (
    <div className="min-h-screen bg-[#FBF8F3] text-slate-800 flex flex-col selection:bg-[#4D7080] selection:text-white">
      {/* Navbar without any host button */}
      <Navbar
        onOpenBrochure={() => setIsBrochureOpen(true)}
        onOpenBooking={scrollToBooking}
        onOpenMyBooking={() => setIsMyBookingOpen(true)}
        onOpenGuide={() => setIsGuestGuideOpen(true)}
        onOpenAdmin={() => navigateTo('anfitrion')}
        promoBanner={hostSettings.promoBanner}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section with Live Availability Check */}
        <Hero
          checkInDate={checkInDate}
          setCheckInDate={setCheckInDate}
          checkOutDate={checkOutDate}
          setCheckOutDate={setCheckOutDate}
          selectedDepartment={selectedDepartment}
          onDepartmentChange={handleDepartmentChange}
          adultsCount={adultsCount}
          minorsCount={minorsCount}
          infantsCount={infantsCount}
          onUpdateGuests={handleUpdateGuestsBreakdown}
          onSearchClick={scrollToBooking}
          onOpenBrochure={() => setIsBrochureOpen(true)}
          onViewDepartmentPhotos={handleViewDepartmentPhotos}
          unavailableDates={unavailableDates}
        />

        {/* The Apartments Overview & Integrated Photo Gallery */}
        <ApartmentOverview
          onOpenBooking={scrollToBooking}
          selectedDepartment={selectedDepartment}
          onSelectDepartment={handleDepartmentChange}
          activeGalleryDept={activeGalleryDept}
          onChangeGalleryDept={setActiveGalleryDept}
          selectedPhotoId={selectedGalleryPhotoId}
          onCloseSelectedPhoto={() => setSelectedGalleryPhotoId(null)}
        />

        {/* Complete Amenities & Confort */}
        <AmenitiesSection />

        {/* Interactive Online Booking Engine with Visual Availability Calendar */}
        <BookingSystem
          checkInDate={checkInDate}
          setCheckInDate={setCheckInDate}
          checkOutDate={checkOutDate}
          setCheckOutDate={setCheckOutDate}
          selectedDepartment={selectedDepartment}
          onDepartmentChange={handleDepartmentChange}
          adultsCount={adultsCount}
          minorsCount={minorsCount}
          infantsCount={infantsCount}
          onUpdateGuests={handleUpdateGuestsBreakdown}
          guestsCount={guestsCount}
          onReservationCreated={handleReservationCreated}
          existingReservations={reservations}
          hostSettings={hostSettings}
        />

        {/* Tariffs, Conditions, FAQ & Commercial Partnerships */}
        <TariffsAndRules
          onOpenBooking={scrollToBooking}
          partnerships={hostSettings.partnerships}
        />

        {/* Location & Cruz del Eje Guide */}
        <LocationSection />
      </main>

      {/* Footer with subtle secret lock icon for host */}
      <Footer
        onOpenBooking={scrollToBooking}
        onOpenBrochure={() => setIsBrochureOpen(true)}
        onOpenMyBooking={() => setIsMyBookingOpen(true)}
        onOpenGuide={() => setIsGuestGuideOpen(true)}
        onOpenAdmin={() => navigateTo('anfitrion')}
      />

      {/* Floating WhatsApp Action Button */}
      <FloatingWhatsApp />

      {/* Official Brochure Viewer Modal */}
      <BrochureModal
        isOpen={isBrochureOpen}
        onClose={() => setIsBrochureOpen(false)}
        onOpenBooking={scrollToBooking}
      />

      {/* Guest Booking Lookup Modal */}
      <MyReservationsModal
        isOpen={isMyBookingOpen}
        onClose={() => setIsMyBookingOpen(false)}
        reservations={reservations}
      />

      {/* Official Guest Guide Modal */}
      <GuestGuideModal
        isOpen={isGuestGuideOpen}
        onClose={() => setIsGuestGuideOpen(false)}
      />
    </div>
  );
}
