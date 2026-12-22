import React, { useState, useEffect } from 'react';
import { X, Calendar, MapPin, CreditCard, Ticket, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TicketRecord {
  ticketId: string;
  movieId: string;
  movieTitle: string;
  hall: string;
  slot: string;
  seats: string[];
  totalPrice: number;
  paymentMethod: string;
  createdAt: string;
}

interface MyBookingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
  bookingVersion?: number;
}

export default function MyBookingsModal({ isOpen, onClose, userEmail, bookingVersion }: MyBookingsModalProps) {
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen || !userEmail) return;

    setLoading(true);
    setError('');
    fetch(`/api/my-tickets?email=${encodeURIComponent(userEmail)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load tickets');
        return res.json();
      })
      .then((data) => {
        setTickets(data.tickets || []);
      })
      .catch((err) => {
        console.error('Error fetching my tickets:', err);
        setError('Unable to fetch your reservations ledger.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [isOpen, userEmail, bookingVersion]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 p-4 flex items-center justify-center min-h-screen">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="brutalist-card-lg w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh] relative"
        id="my-bookings-history-modal"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b-4 border-black bg-[#FFE600] shrink-0">
          <div className="flex items-center gap-2">
            <div className="bg-black text-[#FFE600] p-1.5 border-2 border-black">
              <Ticket className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-black uppercase text-black font-display tracking-tight leading-none">
                MY BOOKING LEDGER
              </h3>
              <span className="text-[9px] font-mono font-bold text-neutral-800 uppercase">
                {tickets.length} VERIFIED PASSES FOR {userEmail}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="bg-black text-white hover:bg-[#FF0000] p-1.5 border-2 border-black cursor-pointer transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body content */}
        <div className="flex-grow overflow-y-auto p-6 space-y-4 min-h-[300px] bg-[#F4F0EA]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-black space-y-3 font-mono">
              <Loader2 className="h-8 w-8 text-black animate-spin" />
              <p className="text-xs uppercase font-black tracking-widest">
                FETCHING RESERVATION LEDGER...
              </p>
            </div>
          ) : error ? (
            <div className="border-3 border-black bg-[#FF0000] text-white p-6 text-center space-y-2 font-mono shadow-[6px_6px_0_var(--shadow-color)]">
              <AlertCircle className="h-8 w-8 mx-auto" />
              <p className="text-sm font-black uppercase">DATABASE UNREACHABLE</p>
              <p className="text-xs">{error}</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="border-3 border-dashed border-black bg-white p-12 text-center space-y-3 font-mono">
              <div className="h-12 w-12 bg-black text-[#FFE600] flex items-center justify-center mx-auto border-2 border-black shadow-[4px_4px_0_var(--shadow-color)]">
                <Ticket className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-black uppercase text-black">NO TICKETS BOOKED YET</h4>
              <p className="text-xs font-bold text-neutral-600 max-w-sm mx-auto">
                Completed bookings will appear in this ledger with entry QR codes and tax invoices.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map((ticket) => (
                <div
                  key={ticket.ticketId}
                  className="brutalist-card p-5 space-y-3 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-grow">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h4 className="text-base font-black uppercase text-black font-display leading-tight">
                        {ticket.movieTitle}
                      </h4>
                      <span className="bg-black text-[#FFE600] font-mono text-xs font-black px-2.5 py-0.5 border border-black shadow-[2px_2px_0_var(--shadow-color)]">
                        {ticket.ticketId}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs font-bold text-neutral-800">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-black shrink-0" />
                        <span className="truncate">{ticket.hall.split(',')[0]}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-black shrink-0" />
                        <span>{ticket.slot}</span>
                      </div>
                      <div className="flex items-center gap-1.5 col-span-2 sm:col-span-1">
                        <Ticket className="h-3.5 w-3.5 text-black shrink-0" />
                        <span className="bg-[#FFE600] px-1 border border-black font-black">
                          {ticket.seats.join(', ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t-2 md:border-t-0 md:border-l-2 border-black pt-3 md:pt-0 md:pl-4 flex md:flex-col items-baseline md:items-end justify-between shrink-0 font-mono">
                    <span className="text-sm font-black text-black">
                      NRs. {ticket.totalPrice}
                    </span>
                    <span className="text-[9px] bg-neutral-200 px-1.5 py-0.5 border border-black font-black uppercase mt-1">
                      {ticket.paymentMethod.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t-4 border-black text-[10px] text-black text-center font-mono font-black uppercase bg-white shrink-0">
          CINEPREMIUM NEPAL • VERIFIED PATRON BOOKING RECORD
        </div>
      </motion.div>
    </div>
  );
}
