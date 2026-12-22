/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import MovieGrid from './components/MovieGrid';
import NowShowingCarousel from './components/NowShowingCarousel';
import TimeSlots from './components/TimeSlots';
import SeatGrid from './components/SeatGrid';
import Sidebar from './components/Sidebar';
import PaymentModal from './components/PaymentModal';
import SuccessView from './components/SuccessView';
import UpcomingMovies from './components/UpcomingMovies';
import SpecialEvents from './components/SpecialEvents';
import Footer from './components/Footer';
import { MOVIES, CINEMA_LOCATIONS, getHallSeatingLayout, getSeatCategoryAndPrice } from './data';
import { Movie } from './types';
import { motion, AnimatePresence } from 'motion/react';
import OnboardingAuthModal from './components/OnboardingAuthModal';
import MyBookingsModal from './components/MyBookingsModal';
import AdminPanelModal from './components/AdminPanelModal';
import { ArrowRight, Ticket } from 'lucide-react';

export default function App() {
  // User Authentication hooks
  const [user, setUser] = useState<{ name: string; email: string; isAdmin?: boolean } | null>(() => {
    try {
      const saved = localStorage.getItem('cinepremium_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  const handleUserSignIn = (profile: { name: string; email: string; isAdmin?: boolean }) => {
    setUser(profile);
    localStorage.setItem('cinepremium_user', JSON.stringify(profile));
    setShowAuthModal(false);
  };

  const handleUserSignOut = () => {
    setUser(null);
    localStorage.removeItem('cinepremium_user');
  };

  const handleLater = () => {
    setShowAuthModal(false);
  };

  // Cinema Hall selection
  const [selectedHall, setSelectedHall] = useState<string>(CINEMA_LOCATIONS[0]);
  
  // Dynamic Movies State (initialized with fallback to maintain instant offline availability)
  const [movies, setMovies] = useState<Movie[]>(MOVIES);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  
  // Selected Film spotlight
  const [selectedMovieId, setSelectedMovieId] = useState<string>(MOVIES[0].id);
  const activeMovie = movies.find((m) => m.id === selectedMovieId) || movies[0] || MOVIES[0];

  // Fetch dynamic movies from Express/Firestore database API
  const loadDynamicMovies = () => {
    fetch('/api/movies')
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load catalog");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data.movies) && data.movies.length > 0) {
          setMovies(data.movies);
          const stillExists = data.movies.some((m: any) => m.id === selectedMovieId);
          if (!stillExists) {
            setSelectedMovieId(data.movies[0].id);
          }
        }
      })
      .catch((err) => {
        console.error("Error loading dynamic movies:", err);
      });
  };

  useEffect(() => {
    loadDynamicMovies();
  }, []);

  // Showtime slot allocation
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);

  // Seat reservations mapping array
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  
  // Occupied seats that synchronize with the backend database
  const [occupiedSeats, setOccupiedSeats] = useState<string[]>([]);
  const [loadingSeats, setLoadingSeats] = useState<boolean>(false);

  // Fetch occupied seats from Express API or fallback deterministically
  const fetchOccupiedSeats = () => {
    if (!selectedTimeSlot) {
      setOccupiedSeats([]);
      return;
    }
    fetch(`/api/occupied-seats?hall=${encodeURIComponent(selectedHall)}&movieId=${selectedMovieId}&slot=${encodeURIComponent(selectedTimeSlot)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load occupied seats");
        return res.json();
      })
      .then((data) => {
        setOccupiedSeats(data.seats || []);
      })
      .catch((err) => {
        console.error("Error loading occupied seats:", err);
        setOccupiedSeats([]);
      })
      .finally(() => {
        setLoadingSeats(false);
      });
  };

  useEffect(() => {
    if (!selectedTimeSlot) {
      setOccupiedSeats([]);
      setLoadingSeats(false);
      return;
    }
    setLoadingSeats(true);
    fetchOccupiedSeats();
    // Live-sync polling so seats booked/released by other sessions (incl. admin)
    // propagate to the booking page in near real-time.
    const poll = setInterval(fetchOccupiedSeats, 10000);
    return () => clearInterval(poll);
  }, [selectedHall, selectedMovieId, selectedTimeSlot]);
  
  // Carousel states
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);
  const [hasUserInteracted, setHasUserInteracted] = useState<boolean>(false);

  // Billing and Payment status overlays
  const [isPaymentOpen, setIsPaymentOpen] = useState<boolean>(false);
  const [showMyBookingsModal, setShowMyBookingsModal] = useState<boolean>(false);
  const [bookingVersion, setBookingVersion] = useState<number>(0);
  const [viewState, setViewState] = useState<'LOBBY' | 'SUCCESS'>('LOBBY');
  const [successDetails, setSuccessDetails] = useState<{
    ticketId: string;
    paymentMethod: string;
  } | null>(null);

  // Reset secondary session selection when movie selection shifts
  const handleMovieSelect = (id: string) => {
    setSelectedMovieId(id);
    setSelectedTimeSlot(null);
    setSelectedSeats([]);
    setHasUserInteracted(true);

    // Auto-scroll down to the SHOWTIME SCHEDULE selector for the chosen film
    setTimeout(() => {
      const targetElement = document.getElementById('session-time-slots-section');
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
  };

  // Reset seats chosen when showtime slot shifts
  const handleTimeSlotSelect = (slot: string) => {
    setSelectedTimeSlot(slot);
    setSelectedSeats([]);
    setHasUserInteracted(true);
    
    // Smooth scroll down to the Seating Selection Area when slot is selected
    setTimeout(() => {
      const targetElement = document.getElementById('auditorium-seat-reservation-section');
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  // Toggle seat selection
  const handleSeatToggle = (seatId: string) => {
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((id) => id !== seatId)
        : [...prev, seatId]
    );
    setHasUserInteracted(true);
  };

  const handleSeatRemove = (seatId: string) => {
    setSelectedSeats((prev) => prev.filter((id) => id !== seatId));
  };

  // Cumulative dynamic seat cost pricing compilation
  const calculateTotalPrice = () => {
    const layout = getHallSeatingLayout(selectedHall);
    return selectedSeats.reduce((sum, seatId) => {
      const row = seatId.charAt(0);
      const { price } = getSeatCategoryAndPrice(row, layout.rows);
      return sum + price;
    }, 0);
  };

  const totalPrice = calculateTotalPrice();

  // Execute confirmation
  const handlePaymentSuccess = (method: string, ticketId: string) => {
    setSuccessDetails({ ticketId, paymentMethod: method });
    setViewState('SUCCESS');
    setIsPaymentOpen(false);
    setBookingVersion((v) => v + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Restore state for lobby re-entries
  const handleLobbyReturn = () => {
    setSelectedSeats([]);
    setSelectedTimeSlot(null);
    setSuccessDetails(null);
    setHasUserInteracted(false);
    setSelectedMovieId(movies[0]?.id || MOVIES[0].id);
    setViewState('LOBBY');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Checkout handler - requires login
  const handleCheckout = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setIsPaymentOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F4F0EA] text-black relative flex flex-col antialiased selection:bg-[#FFE600] selection:text-black">
      <div className="w-full relative z-10 flex-grow flex flex-col">
        {/* Core Header Navigation Bar */}
        <Header 
          selectedHall={selectedHall} 
          onHallChange={setSelectedHall}
          user={user}
          onSignOut={handleUserSignOut}
          onSignInClick={() => setShowAuthModal(true)}
          onMyBookingsClick={() => setShowMyBookingsModal(true)}
          onAdminClick={() => setShowAdminModal(true)}
          onLogoClick={handleLobbyReturn}
        />

        <AnimatePresence mode="wait">
          {viewState === 'LOBBY' ? (
            <motion.div
              key="lobby-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Main Wide Auto-playing Spotlight Carousel Banner */}
              <NowShowingCarousel
                selectedMovieId={selectedMovieId}
                onMovieSelect={handleMovieSelect}
                movies={movies}
              />

              {/* Main Booking Content Grid split */}
              <main className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 pb-24 lg:pb-12">
                
                {/* Step 1: Movie Selection & Scheduled Times Selector */}
                <div className="space-y-10" id="session-showtimes-scheduler-section">
                  <MovieGrid
                    selectedMovieId={selectedMovieId}
                    onMovieSelect={handleMovieSelect}
                    movies={movies}
                  />

                  <TimeSlots
                    selectedSlot={selectedTimeSlot}
                    onSlotSelect={handleTimeSlotSelect}
                  />
                </div>

                {/* Step 2: Interactive Seating Selection and Sticky Reservation Invoice */}
                <div className="flex flex-col gap-8 lg:flex-row lg:items-start pt-2" id="auditorium-seat-reservation-section">
                  {/* Left Side: Seating Selection Arena */}
                  <div className="flex-1 w-full min-w-0">
                    <SeatGrid
                      selectedSlot={selectedTimeSlot}
                      selectedSeats={selectedSeats}
                      onSeatToggle={handleSeatToggle}
                      selectedHall={selectedHall}
                      occupiedSeats={occupiedSeats}
                      onHallChange={setSelectedHall}
                    />
                  </div>

                  {/* Right Side: Sticky Checkout Invoice */}
                  <div className="w-full lg:w-[320px] shrink-0 lg:sticky lg:top-24 self-start z-10">
                    <Sidebar
                      movie={activeMovie}
                      selectedHall={selectedHall}
                      selectedSlot={selectedTimeSlot}
                      selectedSeats={selectedSeats}
                      totalPrice={totalPrice}
                      onProceed={handleCheckout}
                      onSeatRemove={handleSeatRemove}
                    />
                  </div>
                </div>

                {/* Blockbuster Release Shelves */}
                <UpcomingMovies />

                {/* VIP & Special Experiences */}
                <SpecialEvents />
              </main>

              {/* Mobile/Tablet Adaptive Sticky Bottom Payment Bar */}
              <div className="lg:hidden fixed bottom-3 left-3 right-3 z-40 bg-black text-white border-4 border-black p-3.5 flex items-center justify-between shadow-[6px_6px_0_#FFE600]">
                <div className="flex flex-col">
                  <span className="text-[9px] font-mono text-neutral-300 uppercase tracking-widest font-black leading-none mb-1">
                    {selectedSeats.length > 0 ? `${selectedSeats.length} SEATS RESERVED` : 'NO SEATS SELECTED'}
                  </span>
                  <p className="text-sm font-black text-[#FFE600] font-mono leading-none">
                    NRs. {totalPrice + Math.round(totalPrice * 0.13)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={selectedSeats.length === 0 || !selectedTimeSlot}
                  onClick={handleCheckout}
                  className={`flex items-center justify-center gap-2 text-xs font-black tracking-wider px-4 h-9 uppercase shrink-0 border-2 border-black transition-all ${
                    selectedSeats.length > 0 && selectedTimeSlot
                      ? 'bg-[#FFE600] text-black shadow-[2px_2px_0_#FFF] active:translate-x-0.5 active:translate-y-0.5 cursor-pointer'
                      : 'bg-neutral-800 text-neutral-500 cursor-not-allowed border-neutral-700'
                  }`}
                >
                  <span>CHECKOUT</span>
                  <ArrowRight className="h-3.5 w-3.5 stroke-[3px]" />
                </button>
              </div>
            </motion.div>
          ) : (
            successDetails && (
              <SuccessView
                ticketId={successDetails.ticketId}
                movie={activeMovie}
                hallLocation={selectedHall}
                slot={selectedTimeSlot || 'Standard Slot'}
                selectedSeats={selectedSeats}
                totalAmount={totalPrice + Math.round(totalPrice * 0.13)}
                paymentMethod={successDetails.paymentMethod}
                onReset={handleLobbyReturn}
              />
            )
          )}
        </AnimatePresence>

        {/* Payment Modal checkout gatekeeper */}
        <AnimatePresence>
          {isPaymentOpen && (
            <PaymentModal
              isOpen={isPaymentOpen}
              onClose={() => setIsPaymentOpen(false)}
              movie={activeMovie}
              selectedHall={selectedHall}
              selectedSlot={selectedTimeSlot || ''}
              selectedSeats={selectedSeats}
              totalPrice={totalPrice + Math.round(totalPrice * 0.13)}
              onPaymentSuccess={handlePaymentSuccess}
              userEmail={user?.email || ''}
              userName={user?.name || ''}
            />
          )}
        </AnimatePresence>

        {/* My Bookings History Ledger Overlay */}
        <AnimatePresence>
          {showMyBookingsModal && (
            <MyBookingsModal
              isOpen={showMyBookingsModal}
              onClose={() => setShowMyBookingsModal(false)}
              userEmail={user?.email || 'guest@cinepremium.com.np'}
              bookingVersion={bookingVersion}
            />
          )}
        </AnimatePresence>

        {/* Onboarding Authentication Overlay Portal */}
        <AnimatePresence>
          {showAuthModal && (
            <OnboardingAuthModal
              onSignIn={handleUserSignIn}
              onLater={handleLater}
            />
          )}
        </AnimatePresence>

        {/* Admin Panel Modal Overlay Portal */}
        <AnimatePresence>
          {showAdminModal && (
            <AdminPanelModal
              isOpen={showAdminModal}
              onClose={() => {
                setShowAdminModal(false);
                loadDynamicMovies();
              }}
              onMoviesUpdated={loadDynamicMovies}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Nepal film regulatory compliant footer */}
      <Footer />
    </div>
  );
}
