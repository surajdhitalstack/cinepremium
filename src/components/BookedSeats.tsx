import React, { useState, useEffect } from 'react';
import { Loader2, RefreshCw, Check, AlertCircle, Armchair } from 'lucide-react';
import { getHallSeatingLayout, getSeatCategoryAndPrice, CINEMA_LOCATIONS, TIME_SLOTS } from '../data';
import { Movie } from '../types';

interface BookedSeatsProps {
  movies: Movie[];
}

export default function BookedSeats({ movies }: BookedSeatsProps) {
  const [selectedMovieId, setSelectedMovieId] = useState<string>('');
  const [selectedHall, setSelectedHall] = useState<string>(CINEMA_LOCATIONS[0]);
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS[1]);
  const [occupiedSeats, setOccupiedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [releasing, setReleasing] = useState<boolean>(false);
  const [releaseError, setReleaseError] = useState('');
  const [releaseSuccess, setReleaseSuccess] = useState('');
  const [confirmReleaseId, setConfirmReleaseId] = useState<string | null>(null);

  const movieId = selectedMovieId || movies[0]?.id || '';

  const fetchOccupancy = () => {
    if (!movieId) return;
    setLoading(true);
    setReleaseError('');
    setReleaseSuccess('');
    fetch(`/api/occupied-seats?hall=${encodeURIComponent(selectedHall)}&movieId=${movieId}&slot=${encodeURIComponent(selectedSlot)}`)
      .then(res => res.json())
      .then(data => setOccupiedSeats(data.seats || []))
      .catch(err => {
        console.error("Error loading occupancy:", err);
        setReleaseError("Failed to load seat occupancy.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!movieId) return;
    fetchOccupancy();
    // Live-sync polling so seats newly booked on the public site appear here
    // without requiring the admin to hit REFRESH manually.
    const poll = setInterval(fetchOccupancy, 5000);
    return () => clearInterval(poll);
  }, [movieId, selectedHall, selectedSlot]);

  const layout = getHallSeatingLayout(selectedHall);
  const occupiedSet = new Set(occupiedSeats);
  const totalSeats = layout.rows.reduce((sum, row) => sum + (layout.columns.length - layout.gaps.length), 0);
  const bookedCount = occupiedSeats.length;

  const handleReleaseSeat = (seatId: string) => {
    setReleasing(true);
    setReleaseError('');
    setReleaseSuccess('');
    fetch('/api/admin/release-seats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('cinepremium_token') || ''}` },
      body: JSON.stringify({
        hall: selectedHall,
        movieId,
        slot: selectedSlot,
        seats: [seatId],
      }),
    })
      .then(res => {
        if (!res.ok) throw new Error("Release failed");
        return res.json();
      })
      .then(() => {
        setOccupiedSeats(prev => prev.filter(s => s !== seatId));
        setReleaseSuccess(`${seatId} released from booking. Seat is now available.`);
      })
      .catch(err => {
        console.error("Error releasing seat:", err);
        setReleaseError("Failed to release seat. Please try again.");
      })
      .finally(() => {
        setReleasing(false);
        setConfirmReleaseId(null);
        setTimeout(() => setReleaseSuccess(''), 3500);
      });
  };

  return (
    <div className="space-y-4">
      {/* Scope selectors */}
      <div className="brutalist-card p-4 bg-white space-y-3">
        <div className="flex items-center justify-between border-b-2 border-black pb-2">
          <div>
            <h4 className="text-sm font-black uppercase text-black font-display">
              BOOKED SEATS AUDITOR
            </h4>
            <p className="text-[10px] text-neutral-600 font-mono font-bold">
              Live occupancy map per screening
            </p>
          </div>
          <button
            type="button"
            onClick={fetchOccupancy}
            className="brutalist-btn brutalist-btn-yellow text-[10px] py-1 px-2.5 gap-1.5"
          >
            <RefreshCw className="h-3 w-3" />
            <span>REFRESH</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs font-bold text-black">
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-black block">MOVIE</label>
            <select
              value={movieId}
              onChange={(e) => setSelectedMovieId(e.target.value)}
              className="brutalist-input py-1.5 px-3 w-full"
            >
              {movies.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-black block">HALL</label>
            <select
              value={selectedHall}
              onChange={(e) => setSelectedHall(e.target.value)}
              className="brutalist-input py-1.5 px-3 w-full"
            >
              {CINEMA_LOCATIONS.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-black block">SHOWTIME</label>
            <select
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              className="brutalist-input py-1.5 px-3 w-full"
            >
              {TIME_SLOTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary chips */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
          <span className="bg-black text-[#FFE600] px-2 py-0.5 border border-black">
            BOOKED: {bookedCount}
          </span>
          <span className="bg-white text-black px-2 py-0.5 border-2 border-black">
            AVAILABLE: {totalSeats - bookedCount}
          </span>
          <span className="bg-white text-black px-2 py-0.5 border-2 border-black">
            CAPACITY: {totalSeats}
          </span>
        </div>

        {releaseSuccess && (
          <div className="border-2 border-black bg-[#00E676] text-black p-2.5 font-black font-mono text-xs flex items-center gap-2">
            <Check className="h-4 w-4" />
            <span>{releaseSuccess}</span>
          </div>
        )}
        {releaseError && (
          <div className="border-2 border-black bg-[#FF0000] text-white p-2.5 font-black font-mono text-xs flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{releaseError}</span>
          </div>
        )}
      </div>

      {/* Loud mini-screen banner */}
      <div className="border-4 border-black bg-[#FFE600] p-2 text-center font-mono text-[10px] font-black uppercase text-black shadow-[4px_4px_0_var(--shadow-color)]">
        PUBLISHED SCREEN ⟶ TAP A BOOKED SEAT TO RELEASE
      </div>

      {/* Seat map grid */}
      <div className="brutalist-card p-5 bg-[#111111] overflow-x-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2">
            <Loader2 className="h-6 w-6 text-[#FFE600] animate-spin" />
            <span className="text-[#FFE600] font-mono text-[10px] font-black uppercase">LOADING OCCUPANCY...</span>
          </div>
        ) : (
          <div className="min-w-[520px] mx-auto">
            {/* Screen */}
            <div className="mx-auto mb-6 w-3/4">
              <div className="h-2 rounded-t-full bg-gradient-to-r from-transparent via-white to-transparent border border-white/60" />
              <div className="text-center mt-1 font-mono text-[9px] font-black uppercase text-neutral-400">
                SCREEN {selectedHall.split(',')[1]?.trim() || ''} • {selectedSlot}
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 mb-4 font-mono text-[9px] font-black uppercase text-neutral-300">
              <span className="flex items-center gap-1.5">
                <Armchair className="h-3.5 w-3.5 text-neutral-500" />
                <span>AVAILABLE</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Armchair className="h-3.5 w-3.5 text-white" />
                <span>BOOKED</span>
              </span>
            </div>

            <div className="space-y-1.5">
              {layout.rows.map((row) => {
                const { label } = getSeatCategoryAndPrice(row, layout.rows);
                return (
                  <div key={row} className="flex items-center gap-1.5">
                    <span className="w-4 shrink-0 font-mono text-[10px] font-black text-[#FFE600]">{row}</span>
                    <div className="flex flex-1 items-center gap-1.5 justify-center flex-wrap">
                      {layout.columns.map((col) => {
                        if (layout.gaps.includes(col)) {
                          return <div key={`g-${col}`} className="w-7 sm:w-8 h-7" />;
                        }
                        const seatId = `${row}${col}`;
                        const booked = occupiedSet.has(seatId);
                        const releasingNow = confirmReleaseId === seatId;
                        return (
                          <button
                            key={seatId}
                            type="button"
                            disabled={releasing}
                            onClick={() => {
                              if (booked) {
                                if (releasingNow) {
                                  handleReleaseSeat(seatId);
                                } else {
                                  setConfirmReleaseId(seatId);
                                }
                              }
                            }}
                            title={booked ? `${seatId} (BOOKED) - click to release` : `${seatId} (${label}) - available`}
                            className={`relative w-7 sm:w-8 h-7 text-[8px] font-mono font-black transition-all ${
                              booked
                                ? releasingNow
                                  ? 'bg-[#FF0000] text-white border-2 border-white scale-110 cursor-pointer'
                                  : 'bg-white text-black border border-[#00E676] cursor-pointer hover:bg-[#FFE600] shadow-[2px_2px_0_var(--shadow-color)]'
                                : 'bg-neutral-800 text-neutral-500 border border-neutral-700'
                            }`}
                          >
                            {releasingNow ? (
                              releasing ? (
                                <Loader2 className="h-3 w-3 mx-auto animate-spin text-white" />
                              ) : (
                                <span className="text-[7px] leading-none">FREE?</span>
                              )
                            ) : (
                              col
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <span className="w-4 shrink-0 font-mono text-[10px] font-black text-neutral-500">{row}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 brutalist-card p-4 bg-white font-mono text-[10px] font-black uppercase">
        <span>Overbooking protection active — released seats return instantly to the public inventory.</span>
        <div className="flex items-center gap-2">
          <span>RELEASING:</span>
          <span className="bg-black text-[#FFE600] px-2 py-0.5 border border-black">
            {confirmReleaseId ? `CONFIRM ${confirmReleaseId}` : 'NONE SELECTED'}
          </span>
        </div>
      </div>
    </div>
  );
}