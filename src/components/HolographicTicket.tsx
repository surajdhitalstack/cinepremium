import React, { useState } from 'react';
import { Movie } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, QrCode, Check, Copy, Film, Volume2, ShieldCheck } from 'lucide-react';

interface HolographicTicketProps {
  movie: Movie;
  slot: string;
  selectedSeats: string[];
  totalAmount: number;
  hallLocation: string;
  paymentMethod: string;
  ticketId: string;
}

export default function HolographicTicket({
  movie,
  slot,
  selectedSeats,
  totalAmount,
  hallLocation,
  paymentMethod,
  ticketId,
}: HolographicTicketProps) {
  const [activeSeatIndex, setActiveSeatIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const currentSeat = selectedSeats[activeSeatIndex] || selectedSeats[0] || 'A1';
  
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleCopy = () => {
    navigator.clipboard?.writeText(ticketId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-4" id="holographic-ticket-wrapper">
      {/* SVG Bump Filter required for Uiverse Holographic Effect */}
      <svg className="uiverse-ticket-filter">
        <defs>
          <filter id="bump">
            <feTurbulence
              result="noise"
              numOctaves="3"
              baseFrequency="0.7"
              type="fractalNoise"
            />
            <feSpecularLighting
              in="noise"
              result="specular"
              lightingColor="#fffffc"
              specularExponent="25"
              specularConstant="0.8"
              surfaceScale="0.15"
            >
              <fePointLight z="210" y="100" x="100" />
            </feSpecularLighting>
            <feComposite
              result="noise2"
              operator="in"
              in="specular"
              in2="SourceGraphic"
            />
            <feBlend mode="screen" in2="noise2" in="SourceGraphic" />
          </filter>
        </defs>
      </svg>

      {/* Multiple Seat Selector Tabs if > 1 seat */}
      {selectedSeats.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 bg-black/90 p-2 border-3 border-black shadow-[4px_4px_0_var(--shadow-color)]">
          <span className="font-mono text-[10px] font-black uppercase text-[#FFE600] px-2">
            SELECT SEAT PASS:
          </span>
          {selectedSeats.map((seat, index) => (
            <button
              key={seat}
              type="button"
              onClick={() => setActiveSeatIndex(index)}
              className={`px-3 py-1 font-mono text-xs font-black border-2 border-black transition-all cursor-pointer ${
                activeSeatIndex === index
                  ? 'bg-[#FFE600] text-black shadow-[2px_2px_0_#fff] scale-105'
                  : 'bg-white text-black hover:bg-neutral-200'
              }`}
            >
              SEAT {seat}
            </button>
          ))}
        </div>
      )}

      {/* Main Animated Ticket Container */}
      <motion.div
        key={currentSeat}
        initial={{ opacity: 0, scale: 0.8, y: 30, rotateX: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: -30 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="relative group"
      >
        {/* Glow / Sparkle accents around the ticket */}
        <div className="absolute -top-3 -right-3 z-20 bg-black text-[#FFE600] p-1.5 border-2 border-black shadow-[3px_3px_0_var(--shadow-color)] rotate-12 animate-pulse">
          <Sparkles className="h-4 w-4" />
        </div>

        {/* The Exact Uiverse Holographic Perforated Card Structure */}
        <div className="uiverse-ticket-card">
          {/* Notes Overlay Layer */}
          <div className="uiverse-ticket-notes">♪♪♪♪♪</div>
          <div className="uiverse-ticket-notes">♪♪♪♪</div>
          <div className="uiverse-ticket-notes">♪♪♪♪♪</div>

          {/* Header */}
          <div className="uiverse-ticket-header">
            TICKET
            <div className="uiverse-ticket-symbol">✁</div>
          </div>

          {/* Body with Real Movie & Booking Details */}
          <div className="uiverse-ticket-body text-black">
            <div className="space-y-1">
              <div className="flex items-center justify-between border-b border-black/30 pb-1">
                <em className="font-serif text-xs font-bold tracking-tight text-black/80">
                  {movie.genre.split('•')[0] || 'Day pass'} Feature
                </em>
                <span className="font-mono text-[9px] font-black uppercase bg-black text-white px-1.5 py-0.2">
                  {paymentMethod.toUpperCase()}
                </span>
              </div>

              <div className="pt-1">
                <h4 className="font-black font-display text-sm uppercase leading-tight line-clamp-2 text-black drop-shadow-sm">
                  {movie.title}
                </h4>
                <div className="font-mono text-[10px] font-bold text-neutral-900 mt-1">
                  {todayFormatted} • {slot}
                </div>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-dashed border-black/40">
              <div className="font-mono text-[10px] font-black text-black leading-tight">
                {hallLocation.split(',')[0]}
              </div>
              <div className="text-[9px] font-mono text-neutral-800 uppercase line-clamp-1">
                Kathmandu Valley, Nepal • ID: {ticketId}
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] font-black bg-white/70 p-1 border border-black/40 backdrop-blur-xs">
                <span>ADMISSION</span>
                <span>NRs. {Math.round(totalAmount / (selectedSeats.length || 1))}</span>
              </div>
            </div>
          </div>

          {/* Footer with Seat & Barcode */}
          <div className="uiverse-ticket-footer">
            <div className="uiverse-ticket-number">
              Seat <span className="font-black text-base uppercase bg-black text-[#FFE600] px-2 py-0.5 border border-black">{currentSeat}</span>
            </div>
            <div className="uiverse-ticket-barcode" title={`Barcode: ${ticketId}-${currentSeat}`} />
          </div>

          {/* Background with bump filter and holographic rainbow sheen */}
          <div className="uiverse-ticket-bg uiverse-ticket-holographic" />
        </div>
      </motion.div>

      {/* Ticket metadata & action strip */}
      <div className="flex items-center gap-3 bg-white border-3 border-black px-4 py-2 shadow-[4px_4px_0_var(--shadow-color)] font-mono text-xs">
        <span className="font-black text-neutral-600">PASS CODE:</span>
        <span className="font-black text-black bg-[#FFE600] px-1.5 py-0.5 border border-black">{ticketId}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="ml-2 bg-black text-white hover:bg-[#FFE600] hover:text-black px-2 py-1 border border-black font-black uppercase text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#00E676]" />
              <span>COPIED</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>COPY</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
