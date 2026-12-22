import React, { useState } from 'react';
import { UPCOMING_MOVIES } from '../data';
import { Sparkles, Calendar, Bell, Check, Film, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function UpcomingMovies() {
  const [remindedMovies, setRemindedMovies] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('ALL');

  const toggleReminder = (id: string, title: string) => {
    if (remindedMovies.includes(id)) {
      setRemindedMovies((prev) => prev.filter((mId) => mId !== id));
      showToast(`Reminder cancelled for ${title}`);
    } else {
      setRemindedMovies((prev) => [...prev, id]);
      showToast(`Alert registered! We will notify you when ${title} opens for booking.`);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const releaseDates = [
    { label: 'ALL RELEASES', value: 'ALL', count: UPCOMING_MOVIES.length },
    { label: 'AUG 7', value: 'August 7', count: UPCOMING_MOVIES.filter(m => m.releaseDate.includes('August 7')).length },
    { label: 'AUG 14', value: 'August 14', count: UPCOMING_MOVIES.filter(m => m.releaseDate.includes('August 14')).length },
    { label: 'AUG 21', value: 'August 21', count: UPCOMING_MOVIES.filter(m => m.releaseDate.includes('August 21')).length },
    { label: 'AUG 26', value: 'August 26', count: UPCOMING_MOVIES.filter(m => m.releaseDate.includes('August 26')).length },
    { label: 'AUG 28', value: 'August 28', count: UPCOMING_MOVIES.filter(m => m.releaseDate.includes('August 28')).length },
  ];

  const filteredMovies = selectedDateFilter === 'ALL'
    ? UPCOMING_MOVIES
    : UPCOMING_MOVIES.filter((m) => m.releaseDate.includes(selectedDateFilter));

  return (
    <section className="space-y-6" id="upcoming-premieres-section">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 border-3 border-black bg-[#FFE600] text-black px-4 py-3 shadow-[6px_6px_0_var(--shadow-color)] font-mono text-xs font-black flex items-center gap-2 animate-bounce">
          <Check className="h-4 w-4 stroke-[3px]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-4 border-black pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="bg-black text-[#FFE600] p-1 border-2 border-black">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-mono text-xs uppercase font-black tracking-widest text-black bg-[#FFE600] px-2 py-0.5 border-2 border-black">
              NEPAL THEATRICAL CALENDAR • AUGUST 2026
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-black uppercase font-display">
            UPCOMING <span className="underline decoration-4 decoration-[#FFE600]">PREMIERES</span>
          </h2>
          <p className="text-xs font-bold text-neutral-700 max-w-lg">
            Upcoming Nepali and international blockbusters scheduled for multiplex exhibition across Nepal.
          </p>
        </div>

        {/* Date Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {releaseDates.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setSelectedDateFilter(tab.value)}
              className={`px-3 py-1.5 font-mono text-xs font-black border-2 border-black transition-all shadow-[3px_3px_0_var(--shadow-color)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                selectedDateFilter === tab.value
                  ? 'bg-[#FFE600] text-black'
                  : 'bg-white text-black hover:bg-neutral-100'
              }`}
            >
              {tab.label} <span className="text-[10px] opacity-75">({tab.count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredMovies.map((movie, index) => {
            const isReminded = remindedMovies.includes(movie.id);
            return (
              <motion.div
                key={movie.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="brutalist-card flex flex-col justify-between overflow-hidden group bg-white"
              >
                {/* Image banner */}
                <div className="relative aspect-[16/9] overflow-hidden bg-black border-b-4 border-black">
                  <img
                    src={movie.image}
                    alt={movie.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      // Fallback if external image is restricted
                      (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000';
                    }}
                    className="h-full w-full object-cover filter contrast-110 group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80" />

                  {/* Release date tag */}
                  <div className="absolute bottom-3 left-3 bg-[#FFE600] text-black border-2 border-black px-2.5 py-1 font-mono text-xs font-black uppercase shadow-[3px_3px_0_var(--shadow-color)] flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{movie.releaseDate}</span>
                  </div>

                  {/* Format pill */}
                  <div className="absolute top-3 right-3 bg-black text-white border-2 border-white px-2 py-0.5 font-mono text-[9px] font-black uppercase shadow-[2px_2px_0_var(--shadow-color)]">
                    {movie.language}
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="font-mono text-[10px] font-black text-black bg-neutral-200 px-2 py-0.5 inline-block border border-black uppercase">
                      {movie.genre}
                    </div>
                    <h3 className="text-lg font-black uppercase text-black font-display leading-tight line-clamp-1">
                      {movie.title}
                    </h3>
                    <p className="text-xs font-bold text-neutral-700 leading-relaxed line-clamp-3">
                      {movie.description}
                    </p>
                  </div>

                  {/* Action button */}
                  <div className="pt-2 border-t-2 border-black">
                    <button
                      type="button"
                      onClick={() => toggleReminder(movie.id, movie.title)}
                      className={`w-full brutalist-btn text-xs py-2.5 px-3 gap-2 ${
                        isReminded ? 'brutalist-btn-green' : 'brutalist-btn-yellow'
                      }`}
                    >
                      {isReminded ? (
                        <>
                          <Check className="h-4 w-4 stroke-[3px]" />
                          <span>ALERT SUBSCRIBED</span>
                        </>
                      ) : (
                        <>
                          <Bell className="h-4 w-4" />
                          <span>NOTIFY ME ON RELEASE</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
