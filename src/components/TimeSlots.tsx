import React from 'react';
import { Clock, Calendar, AlertCircle } from 'lucide-react';
import { TIME_SLOTS } from '../data';
import { motion } from 'motion/react';

interface TimeSlotsProps {
  selectedSlot: string | null;
  onSlotSelect: (slot: string) => void;
}

export default function TimeSlots({ selectedSlot, onSlotSelect }: TimeSlotsProps) {
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <section className="space-y-4" id="session-time-slots-section">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-4 border-black pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="bg-black text-[#FFE600] p-1 border-2 border-black">
              <Clock className="h-4 w-4" />
            </div>
            <span className="font-mono text-xs uppercase font-black tracking-widest text-black bg-[#FFE600] px-2 py-0.5 border-2 border-black">
              SHOWTIME SCHEDULE
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-black uppercase font-display">
            SELECT <span className="underline decoration-4 decoration-[#FFE600]">SHOWTIME</span>
          </h2>
        </div>
        
        {/* Date Tag */}
        <div className="border-3 border-black bg-white px-3 py-1.5 shadow-[4px_4px_0_var(--shadow-color)] font-mono text-xs font-black uppercase text-black flex items-center gap-2 self-start sm:self-auto">
          <Calendar className="h-3.5 w-3.5" />
          <span>{todayFormatted}</span>
        </div>
      </div>

      <div className="space-y-3">
        {/* Time slot buttons in grid */}
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-5 lg:grid-cols-10">
          {TIME_SLOTS.map((slot, index) => {
            const isSelected = selectedSlot === slot;
            return (
              <motion.button
                key={slot}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                onClick={() => onSlotSelect(slot)}
                className={`flex items-center justify-center gap-2 py-3 px-4 text-xs font-mono font-black tracking-wider uppercase border-3 border-black cursor-pointer select-none transition-all duration-150 ${
                  isSelected
                    ? 'bg-[#FFE600] text-black shadow-[6px_6px_0_var(--shadow-color)] -translate-x-1 -translate-y-1 border-4'
                    : 'bg-white text-black shadow-[4px_4px_0_var(--shadow-color)] hover:bg-[#FFF59D] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--shadow-color)] active:translate-x-1 active:translate-y-1 active:shadow-none'
                }`}
              >
                <Clock className={`h-3.5 w-3.5 ${isSelected ? 'text-black stroke-[3px]' : 'text-neutral-700'}`} />
                <span>{slot}</span>
              </motion.button>
            );
          })}
        </div>
        
        <div className="flex items-center gap-2 border-2 border-black bg-[#FFFDF0] p-2 text-[11px] font-mono font-bold text-black shadow-[2px_2px_0_var(--shadow-color)]">
          <AlertCircle className="h-4 w-4 text-black shrink-0" />
          <span>Selecting a showtime activates the real-time auditorium seat matrix below.</span>
        </div>
      </div>
    </section>
  );
}
