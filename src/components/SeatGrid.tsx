import React from 'react';
import { SeatType } from '../types';
import { SEAT_PRICES, getHallSeatingLayout, getSeatCategoryAndPrice, CINEMA_LOCATIONS } from '../data';
import { Check, Armchair, AlertCircle, Sparkles, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

interface SeatGridProps {
  selectedSlot: string | null;
  selectedSeats: string[];
  onSeatToggle: (seatId: string) => void;
  selectedHall: string;
  occupiedSeats: string[];
  onHallChange?: (hall: string) => void;
}

export default function SeatGrid({
  selectedSlot,
  selectedSeats,
  onSeatToggle,
  selectedHall,
  occupiedSeats,
  onHallChange,
}: SeatGridProps) {
  const layout = getHallSeatingLayout(selectedHall);

  const getSeatColor = (type: SeatType, isSelected: boolean, isOccupied: boolean) => {
    if (isOccupied) {
      return 'bg-neutral-300 text-neutral-500 border-2 border-neutral-400 opacity-60 cursor-not-allowed shadow-none';
    }
    if (isSelected) {
      return 'bg-black text-[#FFE600] border-2 border-black shadow-[3px_3px_0_#FFE600] scale-105 z-10';
    }
    switch (type) {
      case 'ROYAL':
        return 'bg-[#FF3366] text-white border-2 border-black shadow-[2px_2px_0_var(--shadow-color)] hover:bg-[#FF4D7D] hover:-translate-y-0.5';
      case 'LUXURY':
        return 'bg-[#FFE600] text-black border-2 border-black shadow-[2px_2px_0_var(--shadow-color)] hover:bg-[#FFF066] hover:-translate-y-0.5';
      case 'STANDARD':
      default:
        return 'bg-white text-black border-2 border-black shadow-[2px_2px_0_var(--shadow-color)] hover:bg-neutral-100 hover:-translate-y-0.5';
    }
  };

  return (
    <section 
      className="brutalist-card p-6 space-y-6 overflow-hidden bg-white" 
      id="hall-seating-matrix-container"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-4 border-black pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="bg-black text-[#FFE600] p-1.5 border-2 border-black">
              <Armchair className="h-4 w-4" />
            </div>
            <h3 className="text-lg sm:text-xl font-black uppercase text-black font-display tracking-tight">
              AUDITORIUM SEATING MATRIX
            </h3>
          </div>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {onHallChange ? (
              <div className="flex items-center border-2 border-black bg-[#FFFDF0] px-2 py-0.5 shadow-[2px_2px_0_var(--shadow-color)] gap-1">
                <MapPin className="h-3 w-3 text-black" />
                <select
                  value={selectedHall}
                  onChange={(e) => onHallChange(e.target.value)}
                  className="bg-transparent text-[11px] font-mono font-black text-black uppercase outline-none cursor-pointer"
                >
                  {CINEMA_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc} className="bg-white text-black font-mono font-bold">
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <span className="text-[11px] font-mono font-bold text-neutral-600">
                {selectedHall}
              </span>
            )}
            <span className="text-[11px] font-mono font-bold text-neutral-600">
              • {selectedSlot ? `Active Showtime: ${selectedSlot}` : 'Select showtime above'}
            </span>
          </div>
        </div>

        {/* Selected count badge */}
        <div className="border-3 border-black bg-[#FFE600] text-black px-3.5 py-1.5 text-xs font-mono font-black uppercase shadow-[3px_3px_0_var(--shadow-color)] self-start sm:self-auto">
          {selectedSeats.length} SEATS RESERVED
        </div>
      </div>

      {!selectedSlot ? (
        <div className="border-3 border-dashed border-black bg-[#FFFDF0] p-10 text-center space-y-3 font-mono">
          <AlertCircle className="h-8 w-8 mx-auto text-black" />
          <h4 className="text-sm font-black uppercase text-black">AWAITING SHOWTIME SELECTION</h4>
          <p className="text-xs font-bold text-neutral-600 max-w-sm mx-auto">
            Please pick a scheduled showtime above to unlock and inspect real-time seat availability.
          </p>
        </div>
      ) : (
        <>
          {/* 4K Projection Screen Graphic */}
          <div className="w-full flex flex-col items-center py-2">
            <div className="w-full max-w-xl border-4 border-black bg-black text-[#FFE600] py-2 px-4 text-center font-mono text-xs font-black uppercase tracking-widest shadow-[6px_6px_0_#FFE600]">
              ▲ ▲ 4K LASER CURVED PROJECTION SCREEN ▲ ▲
            </div>
            <span className="text-[9px] font-mono font-bold text-neutral-500 uppercase mt-1 tracking-widest">
              ALL EYES TOWARDS THE FRONT
            </span>
          </div>

          {/* Seats Matrix Grid */}
          <div className="overflow-x-auto py-2">
            <div className="min-w-[580px] flex flex-col items-center space-y-3">
              {layout.rows.map((rowLetter) => {
                const { category: rowType } = getSeatCategoryAndPrice(rowLetter, layout.rows);

                return (
                  <div key={rowLetter} className="flex items-center justify-center gap-3 w-full">
                    {/* Left Row Indicator */}
                    <div className="w-7 h-7 flex items-center justify-center bg-black text-[#FFE600] border-2 border-black font-mono text-xs font-black shrink-0 shadow-[2px_2px_0_var(--shadow-color)]">
                      {rowLetter}
                    </div>

                    {/* Seats in this Row */}
                    <div className="flex items-center justify-center gap-2">
                      {layout.columns.map((colNumber) => {
                        if (layout.gaps.includes(colNumber)) {
                          return (
                            <div key={`gap-${rowLetter}-${colNumber}`} className="w-4 sm:w-6" />
                          );
                        }

                        const seatId = `${rowLetter}${colNumber}`;
                        const isSelected = selectedSeats.includes(seatId);
                        const isOccupied = occupiedSeats.includes(seatId);

                        return (
                          <button
                            key={seatId}
                            type="button"
                            disabled={isOccupied}
                            onClick={() => onSeatToggle(seatId)}
                            className={`h-7 w-7 sm:h-8 sm:w-8 flex items-center justify-center font-mono text-[10px] sm:text-xs font-black transition-all cursor-pointer select-none ${getSeatColor(
                              rowType,
                              isSelected,
                              isOccupied
                            )}`}
                            title={`Seat ${seatId} - ${rowType} (NRs. ${SEAT_PRICES[rowType]})`}
                          >
                            {isSelected ? (
                              <Check className="h-4 w-4 stroke-[4px]" />
                            ) : isOccupied ? (
                              '✕'
                            ) : (
                              colNumber
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Row Indicator */}
                    <div className="w-7 h-7 flex items-center justify-center bg-black text-[#FFE600] border-2 border-black font-mono text-xs font-black shrink-0 shadow-[2px_2px_0_var(--shadow-color)]">
                      {rowLetter}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Brutalist Legend Box */}
          <div className="border-3 border-black bg-[#F8F9FA] p-4 shadow-[4px_4px_0_var(--shadow-color)]">
            <div className="text-[10px] font-mono font-black uppercase text-black mb-3">
              TIER CLASSIFICATION & PRICING LEDGER:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono font-bold">
              
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-white border-2 border-black shadow-[2px_2px_0_var(--shadow-color)]" />
                <div>
                  <span className="block font-black text-black">STANDARD</span>
                  <span className="text-[10px] text-neutral-600">NRs. {SEAT_PRICES.STANDARD}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-[#FFE600] border-2 border-black shadow-[2px_2px_0_var(--shadow-color)]" />
                <div>
                  <span className="block font-black text-black">LUXURY</span>
                  <span className="text-[10px] text-neutral-600">NRs. {SEAT_PRICES.LUXURY}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-[#FF3366] border-2 border-black shadow-[2px_2px_0_var(--shadow-color)]" />
                <div>
                  <span className="block font-black text-black">ROYAL</span>
                  <span className="text-[10px] text-neutral-600">NRs. {SEAT_PRICES.ROYAL}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-black text-[#FFE600] border-2 border-black flex items-center justify-center text-[10px] font-black shadow-[2px_2px_0_var(--shadow-color)]">
                  ✓
                </div>
                <div>
                  <span className="block font-black text-black">SELECTED</span>
                  <span className="text-[10px] text-neutral-600">ACTIVE</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-neutral-300 border-2 border-neutral-400 opacity-60 flex items-center justify-center text-[10px] font-black text-neutral-600">
                  ✕
                </div>
                <div>
                  <span className="block font-black text-neutral-500">OCCUPIED</span>
                  <span className="text-[10px] text-neutral-400">UNAVAILABLE</span>
                </div>
              </div>

            </div>
          </div>
        </>
      )}
    </section>
  );
}
