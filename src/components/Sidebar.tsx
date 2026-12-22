import React from 'react';
import { Movie } from '../types';
import { SEAT_PRICES, getHallSeatingLayout, getSeatCategoryAndPrice } from '../data';
import { 
  Ticket, Calendar, Clock, MapPin, CreditCard, ShieldCheck, 
  Trash2, ArrowRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  movie: Movie;
  selectedHall?: string;
  hallLocation?: string;
  selectedSlot: string | null;
  selectedSeats: string[];
  totalPrice: number;
  onProceed?: () => void;
  onProceedToPayment?: () => void;
  onSeatRemove?: (seatId: string) => void;
}

export default function Sidebar({
  movie,
  selectedHall,
  hallLocation,
  selectedSlot,
  selectedSeats,
  totalPrice,
  onProceed,
  onProceedToPayment,
  onSeatRemove,
}: SidebarProps) {
  const currentHall = selectedHall || hallLocation || 'QFX Labim Mall, Lalitpur';
  const handleProceed = onProceed || onProceedToPayment || (() => {});
  const layout = getHallSeatingLayout(currentHall);

  const taxAmount = Math.round(totalPrice * 0.13); // Nepal 13% VAT
  const finalPayable = totalPrice > 0 ? totalPrice + taxAmount : 0;

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <aside 
      className="brutalist-card-lg p-6 space-y-5 sticky top-24 bg-white" 
      id="booking-summary-sidebar-panel"
    >
      {/* Header bar */}
      <div className="flex items-center justify-between border-b-4 border-black pb-3">
        <div className="flex items-center gap-2">
          <div className="bg-black text-[#FFE600] p-1.5 border-2 border-black shadow-[2px_2px_0_var(--shadow-color)]">
            <Ticket className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-black uppercase text-black font-display tracking-tight leading-none">
              BOOKING VOUCHER
            </h3>
            <span className="text-[9px] font-mono font-bold uppercase text-neutral-500">
              LEDGER #{Math.random().toString(36).substring(7).toUpperCase()}
            </span>
          </div>
        </div>

        <div className="bg-[#FFE600] text-black border-2 border-black px-2 py-0.5 font-mono text-[10px] font-black uppercase shadow-[2px_2px_0_var(--shadow-color)]">
          {selectedSeats.length} SEATS
        </div>
      </div>

      {/* Selected Movie Summary Card */}
      <div className="border-3 border-black bg-[#F8F9FA] p-3 shadow-[4px_4px_0_var(--shadow-color)] flex gap-3">
        <img
          src={movie.image}
          alt={movie.title}
          referrerPolicy="no-referrer"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000';
          }}
          className="h-20 w-14 object-cover border-2 border-black shrink-0 bg-black"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="bg-black text-white px-1.5 py-0.5 text-[8px] font-mono font-black uppercase inline-block">
            {movie.language}
          </div>
          <h4 className="text-sm font-black uppercase text-black font-display leading-tight line-clamp-1">
            {movie.title}
          </h4>
          <p className="text-[10px] font-mono font-bold text-neutral-700">
            {movie.genre}
          </p>
          <div className="text-[9px] font-mono font-black text-black">
            ★ {movie.rating} • {movie.duration} MINS
          </div>
        </div>
      </div>

      {/* Session Metadata Details */}
      <div className="border-2 border-black bg-white p-3 space-y-2 font-mono text-xs font-bold text-black">
        <div className="flex items-center justify-between border-b border-neutral-300 pb-1.5">
          <span className="flex items-center gap-1.5 text-neutral-600 text-[11px]">
            <MapPin className="h-3.5 w-3.5 text-black" /> HALL
          </span>
          <span className="text-right font-black uppercase truncate max-w-[140px]">
            {currentHall.split(',')[0]}
          </span>
        </div>

        <div className="flex items-center justify-between border-b border-neutral-300 pb-1.5">
          <span className="flex items-center gap-1.5 text-neutral-600 text-[11px]">
            <Calendar className="h-3.5 w-3.5 text-black" /> DATE
          </span>
          <span className="font-black uppercase">{todayFormatted}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-neutral-600 text-[11px]">
            <Clock className="h-3.5 w-3.5 text-black" /> TIME
          </span>
          <span className={`font-black uppercase ${selectedSlot ? 'bg-[#FFE600] px-1.5 border border-black' : 'text-neutral-400'}`}>
            {selectedSlot || 'NOT SELECTED'}
          </span>
        </div>
      </div>

      {/* Selected Seats Itemized List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[10px] font-mono font-black uppercase text-black">
          <span>ALLOCATED SEATS</span>
          <span>SUBTOTAL</span>
        </div>

        {selectedSeats.length === 0 ? (
          <div className="border-2 border-dashed border-black p-4 text-center text-xs font-mono font-bold text-neutral-500 bg-[#FFFDF0]">
            NO SEATS CURRENTLY SELECTED
          </div>
        ) : (
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            <AnimatePresence>
              {selectedSeats.map((seatId) => {
                const row = seatId.charAt(0);
                const { category: rowType, price } = getSeatCategoryAndPrice(row, layout.rows);

                return (
                  <motion.div
                    key={seatId}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex items-center justify-between border-2 border-black bg-white p-2 text-xs font-mono font-bold shadow-[2px_2px_0_var(--shadow-color)]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="bg-black text-[#FFE600] px-2 py-0.5 font-black text-xs">
                        {seatId}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-neutral-700">
                        {rowType}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-black text-black">NRs. {price}</span>
                      {onSeatRemove && (
                        <button
                          type="button"
                          onClick={() => onSeatRemove(seatId)}
                          className="text-neutral-400 hover:text-[#FF0000] transition-colors p-0.5 cursor-pointer"
                          title="Remove seat"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Pricing Calculation Ledger */}
      <div className="border-3 border-black bg-[#FFE600] p-3.5 space-y-2 shadow-[4px_4px_0_var(--shadow-color)] font-mono text-black">
        <div className="flex justify-between text-xs font-bold">
          <span>TICKET BASE:</span>
          <span>NRs. {totalPrice}</span>
        </div>
        <div className="flex justify-between text-xs font-bold">
          <span>VAT (13%):</span>
          <span>NRs. {taxAmount}</span>
        </div>
        <div className="border-t-2 border-black pt-2 flex justify-between text-sm font-black">
          <span>TOTAL PAYABLE:</span>
          <span className="text-base font-black">NRs. {finalPayable}</span>
        </div>
      </div>

      {/* Simulated Barcode */}
      <div className="flex flex-col items-center justify-center border-2 border-black bg-white p-2">
        <div className="font-mono text-[9px] font-black tracking-[0.4em] uppercase text-black select-none">
          ||| | |||| || ||| |||| | || |||
        </div>
        <span className="text-[8px] font-mono font-bold text-neutral-500 uppercase tracking-widest mt-0.5">
          CPN-SECURE-VOUCHER
        </span>
      </div>

      {/* Very Angry Brutalist Checkout Button */}
      <button
        type="button"
        disabled={selectedSeats.length === 0 || !selectedSlot}
        onClick={handleProceed}
        className={`w-full brutalist-btn text-xs sm:text-sm py-4 px-4 gap-2 ${
          selectedSeats.length > 0 && selectedSlot
            ? 'brutalist-btn-yellow shadow-[6px_6px_0_var(--shadow-color)]'
            : 'brutalist-btn-black opacity-50 cursor-not-allowed'
        }`}
        id="proceed-to-payment-btn"
      >
        <CreditCard className="h-4 w-4 stroke-[3px]" />
        <span>
          {selectedSeats.length === 0
            ? 'SELECT AT LEAST 1 SEAT'
            : !selectedSlot
            ? 'SELECT A SHOWTIME'
            : `CHECKOUT (NRs. ${finalPayable})`}
        </span>
        <ArrowRight className="h-4 w-4 stroke-[3px]" />
      </button>

      {/* Guarantee Stamp */}
      <div className="flex items-center justify-center gap-1.5 text-[9px] font-mono font-black uppercase text-black">
        <ShieldCheck className="h-3.5 w-3.5 text-[#00E676]" />
        <span>INSTANT ESEWA & KHALTI VERIFICATION</span>
      </div>
    </aside>
  );
}
