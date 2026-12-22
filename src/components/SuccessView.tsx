import React, { useState } from 'react';
import { Movie, Seat } from '../types';
import { 
  CheckCircle2, Download, ArrowRight, Ticket, Calendar, 
  Clock, MapPin, QrCode, ShieldCheck, Printer, RefreshCw, Sparkles, Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import HolographicTicket from './HolographicTicket';

interface SuccessViewProps {
  movie: Movie;
  slot: string;
  selectedSeats: string[];
  totalAmount: number;
  hallLocation: string;
  paymentMethod: string;
  onReset: () => void;
  ticketId?: string;
}

export default function SuccessView({
  movie,
  slot,
  selectedSeats,
  totalAmount,
  hallLocation,
  paymentMethod,
  onReset,
  ticketId = `CPN-${Math.floor(100000 + Math.random() * 900000)}`,
}: SuccessViewProps) {
  const [viewMode, setViewMode] = useState<'holographic' | 'detailed'>('holographic');

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6" id="booking-success-boarding-pass-view">
      {/* Top Banner Alert */}
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="border-4 border-black bg-[#00E676] text-black p-4 sm:p-5 shadow-[8px_8px_0_var(--shadow-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="bg-black text-[#00E676] p-2.5 border-2 border-black shrink-0">
            <CheckCircle2 className="h-6 w-6 stroke-[3px]" />
          </div>
          <div>
            <h2 className="text-base sm:text-xl font-black uppercase font-display leading-tight">
              PAYMENT AUTHORIZED • TICKET DISPENSED!
            </h2>
            <p className="text-[11px] font-mono font-bold uppercase text-neutral-900">
              OFFICIAL HOLOGRAPHIC CINEMA PASS GENERATED IN REAL-TIME
            </p>
          </div>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('holographic')}
            className={`px-3 py-1.5 font-mono text-[11px] font-black uppercase border-2 border-black transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === 'holographic'
                ? 'bg-black text-[#FFE600] shadow-[2px_2px_0_#FFE600]'
                : 'bg-white text-black hover:bg-neutral-100'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Hologram Pass</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('detailed')}
            className={`px-3 py-1.5 font-mono text-[11px] font-black uppercase border-2 border-black transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === 'detailed'
                ? 'bg-black text-[#FFE600] shadow-[2px_2px_0_#FFE600]'
                : 'bg-white text-black hover:bg-neutral-100'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Full Invoice</span>
          </button>
        </div>
      </motion.div>

      {/* Main View Area with AnimatePresence */}
      <AnimatePresence mode="wait">
        {viewMode === 'holographic' ? (
          <motion.div
            key="holographic-view"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="brutalist-card p-6 sm:p-8 bg-[#111111] text-white flex flex-col items-center justify-center relative overflow-hidden"
          >
            {/* Background geometric grid accents */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#333_1px,transparent_1px),linear-gradient(to_bottom,#333_1px,transparent_1px)] bg-[size:24px_24px] opacity-25 pointer-events-none" />

            <div className="text-center space-y-1 mb-4 z-10">
              <div className="inline-flex items-center gap-1.5 bg-[#FFE600] text-black font-mono text-[10px] font-black px-2 py-0.5 border border-black uppercase">
                <Sparkles className="h-3 w-3" />
                <span>INTERACTIVE HOLOGRAPHIC FILM PASS</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black font-display uppercase text-white tracking-tight">
                {movie.title}
              </h3>
              <p className="text-xs font-mono text-neutral-400">
                {hallLocation.split(',')[0]} • {slot} • {todayFormatted}
              </p>
            </div>

            {/* The Uiverse Animated Holographic Ticket */}
            <HolographicTicket
              movie={movie}
              slot={slot}
              selectedSeats={selectedSeats}
              totalAmount={totalAmount}
              hallLocation={hallLocation}
              paymentMethod={paymentMethod}
              ticketId={ticketId}
            />

            <div className="mt-4 text-center z-10">
              <p className="text-[11px] font-mono text-neutral-400">
                Tip: Hover over the ticket to interact with the holographic foil and 3D lighting simulation.
              </p>
            </div>
          </motion.div>
        ) : (
          /* The Brutalist Cinema Boarding Pass Ticket */
          <motion.div
            key="detailed-view"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="brutalist-card-lg overflow-hidden relative"
          >
            {/* Ticket Header */}
            <div className="bg-black text-white p-5 border-b-4 border-black flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-[#FFE600] text-black p-1.5 border-2 border-black font-black">
                  <Ticket className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight text-[#FFE600] font-display leading-none">
                    CINEPREMIUM NEPAL
                  </h3>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-neutral-400">
                    OFFICIAL ENTRY PASS & TAX INVOICE
                  </span>
                </div>
              </div>

              <div className="bg-white text-black px-2.5 py-1 font-mono text-xs font-black uppercase border-2 border-white">
                {ticketId}
              </div>
            </div>

            {/* Ticket Body Content */}
            <div className="p-6 sm:p-8 space-y-6 bg-white">
              {/* Movie Showcase */}
              <div className="flex gap-4 border-b-3 border-black pb-6">
                <img
                  src={movie.image}
                  alt={movie.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000';
                  }}
                  className="h-28 w-20 object-cover border-3 border-black shrink-0 bg-black shadow-[4px_4px_0_var(--shadow-color)]"
                />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="bg-[#FFE600] text-black border border-black px-2 py-0.5 font-mono text-[9px] font-black uppercase inline-block">
                    {movie.language} • {movie.genre}
                  </div>
                  <h4 className="text-xl sm:text-2xl font-black uppercase text-black font-display leading-tight">
                    {movie.title}
                  </h4>
                  <p className="text-xs font-mono font-bold text-neutral-700">
                    Runtime: {movie.duration} Minutes • Rating: {movie.rating} ★
                  </p>
                </div>
              </div>

              {/* Key Ticket Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-black">
                
                <div className="border-2 border-black p-2.5 bg-[#FFFDF0]">
                  <span className="text-[9px] font-black uppercase text-neutral-500 block">THEATRE / HALL</span>
                  <span className="text-xs font-black uppercase line-clamp-1">{hallLocation.split(',')[0]}</span>
                </div>

                <div className="border-2 border-black p-2.5 bg-[#FFFDF0]">
                  <span className="text-[9px] font-black uppercase text-neutral-500 block">SHOWTIME</span>
                  <span className="text-xs font-black uppercase bg-[#FFE600] px-1 border border-black inline-block mt-0.5">
                    {slot}
                  </span>
                </div>

                <div className="border-2 border-black p-2.5 bg-[#FFFDF0]">
                  <span className="text-[9px] font-black uppercase text-neutral-500 block">DATE</span>
                  <span className="text-xs font-black uppercase">{todayFormatted.split(',')[0]}</span>
                </div>

                <div className="border-2 border-black p-2.5 bg-[#FFE600]">
                  <span className="text-[9px] font-black uppercase text-black block">SEATS ({selectedSeats.length})</span>
                  <span className="text-sm font-black uppercase">{selectedSeats.join(', ')}</span>
                </div>

              </div>

              {/* Perforated Divider Simulation */}
              <div className="relative flex items-center justify-center my-4">
                <div className="w-full border-b-4 border-dashed border-black" />
                <span className="absolute bg-white px-3 text-[10px] font-mono font-black uppercase text-black">
                  ENTRY VERIFICATION STUB
                </span>
              </div>

              {/* QR Code & Verification Block */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-3 border-black p-4 bg-[#F8F9FA]">
                <div className="space-y-1.5 text-center sm:text-left">
                  <div className="font-mono text-xs font-black uppercase text-black flex items-center justify-center sm:justify-start gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#00E676]" />
                    <span>CRYPTOGRAPHIC GATE TOKEN VALIDATED</span>
                  </div>
                  <p className="text-[11px] font-mono font-bold text-neutral-600 max-w-sm">
                    Present this QR code on your mobile device at the entrance turnstile. Direct scanner access enabled.
                  </p>
                  <div className="text-[10px] font-mono font-black text-black pt-1">
                    SETTLED VIA: <span className="bg-black text-[#FFE600] px-1.5 py-0.5">{paymentMethod.toUpperCase()}</span> • TOTAL PAID: <span className="font-bold">NRs. {totalAmount}</span>
                  </div>
                </div>

                {/* High-Contrast QR Code */}
                <div className="border-3 border-black bg-white p-3 shadow-[4px_4px_0_var(--shadow-color)] shrink-0">
                  <div className="w-24 h-24 bg-black p-1 flex items-center justify-center">
                    <QrCode className="h-20 w-20 text-white" />
                  </div>
                  <span className="block text-[8px] font-mono font-black text-center mt-1 uppercase text-black">
                    SCAN AT GATE
                  </span>
                </div>
              </div>
            </div>

            {/* Footer info strip */}
            <div className="bg-black text-white p-3 font-mono text-[9px] font-black uppercase text-center border-t-4 border-black">
              CINEPREMIUM NEPAL • AUDITORIUM ENTRY STRICTLY ENFORCED UPON ADMISSION
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 pt-2">
        <button
          type="button"
          onClick={handlePrint}
          className="flex-1 brutalist-btn brutalist-btn-white py-3.5 px-4 text-xs font-black gap-2"
        >
          <Printer className="h-4 w-4" />
          <span>PRINT / SAVE TICKET VOUCHER</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="flex-1 brutalist-btn brutalist-btn-yellow py-3.5 px-4 text-xs font-black gap-2 shadow-[6px_6px_0_var(--shadow-color)]"
        >
          <RefreshCw className="h-4 w-4" />
          <span>BOOK ANOTHER SCREENING</span>
        </button>
      </div>
    </div>
  );
}
