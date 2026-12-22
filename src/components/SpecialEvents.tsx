import React, { useState } from 'react';
import { SPECIAL_EXPERIENCES, IMMERSIVE_EVENTS } from '../data';
import { Crown, Sparkles, Check, ArrowRight, X, Calendar, MapPin, MousePointer, Info, Film } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ScrollStack, { ScrollStackItem } from './ScrollStack';

export interface ExhibitionExperience {
  id: string;
  title: string;
  badge: string;
  category: string;
  price: string;
  venue: string;
  description: string;
  features: string[];
  image: string;
  accentColor: string;
}

const ALL_EXHIBITIONS: ExhibitionExperience[] = [
  {
    id: 'exp1',
    title: 'Private Royal Suite Charter',
    badge: 'EXCLUSIVE VIP CHARTER',
    category: 'PRIVATE CINEMA EXPERIENCE',
    price: 'NRs. 25,000 / Screen',
    venue: 'QFX Labim Mall, Royal Lounge',
    description: 'Charter the entire 4K Laser auditorium with dedicated sommelier, plush velvet recliners, custom film selections, and unlimited gourmet hot bar service.',
    features: ['Exclusive 30-seat private hall', 'Dedicated in-seat personal server', 'Customized 4K DCP film selection', 'Gourmet appetizer & mocktail platter'],
    image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=800',
    accentColor: '#FFE600',
  },
  {
    id: 'exp2',
    title: 'Kathmandu Indie Film Festival 2026',
    badge: 'ALL-ACCESS FESTIVAL PASS',
    category: 'CURATED FILM EXHIBITION',
    price: 'NRs. 4,500 / 3-Days',
    venue: 'QFX Chhaya Center, Thamel',
    description: 'Access all screenings across QFX Chhaya Center & Labim Mall with director Q&A sessions, panel discussions, masterclasses, and premiere gala entry.',
    features: ['Access to 18 indie film premieres', 'Director & actor meet-and-greet sessions', 'Official festival badge & merchandise kit', 'Complimentary gala dinner & beverages'],
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=800',
    accentColor: '#00E676',
  },
  {
    id: 'exp3',
    title: 'Retro Hollywood IMAX 70mm Night',
    badge: 'LIMITED EDITION SCREENING',
    category: 'IMMERSIVE 4K REMASTER',
    price: 'NRs. 1,800 / Ticket',
    venue: 'One Cinemas, Eyeplex Mall',
    description: 'Exclusive 4K remaster screening of Interstellar and 2001: A Space Odyssey with live orchestral introduction and 12-channel high-fidelity audio.',
    features: ['IMAX 70mm remastered visual transfer', 'Live symphonic prelude in auditorium', 'Commemorative holographic foil mini-poster', 'Free large butter popcorn refill'],
    image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=800',
    accentColor: '#00F0FF',
  },
  {
    id: 'exp4',
    title: 'Anime & Pop-Culture Cosplay Block',
    badge: 'COMMUNITY GATHERING',
    category: 'POP-CULTURE SHOWCASE',
    price: 'NRs. 950 / Ticket',
    venue: 'QFX Civil Mall, Sundhara',
    description: 'Dress as your favorite character and enjoy premiere anime screenings, official merchandise pop-up booths, fanart exhibitions, and cosplay awards.',
    features: ['Dual Japanese audio with English subs', 'Cosplay runway contest with cash prizes', 'Artist alley & official manga merchandise', 'Photo-booth printout included'],
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800',
    accentColor: '#FF6BFE',
  },
  {
    id: 'exp5',
    title: 'Student & Youth Annual Cinema Club',
    badge: '30% DISCOUNT MEMBERSHIP',
    category: 'ANNUAL PRIVILEGE PASS',
    price: 'NRs. 1,200 / Year',
    venue: 'All CinePremium Locations in Nepal',
    description: 'Special annual club card offering 30% discount on all weekday showtimes, priority bookings for Marvel/DC midnight premieres, and concession upgrades.',
    features: ['30% off all tickets Mon-Thu before 5 PM', 'Free popcorn upgrade on every cinema visit', 'Exclusive 48-hour advance booking window', 'Personalized digital membership NFC card'],
    image: 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?q=80&w=800',
    accentColor: '#FFB800',
  },
];

export default function SpecialEvents() {
  const [selectedExperience, setSelectedExperience] = useState<ExhibitionExperience | null>(null);
  const [reservedAlert, setReservedAlert] = useState<string | null>(null);

  const handleInquiry = (title: string) => {
    setSelectedExperience(null);
    setReservedAlert(`Concierge inquiry received for "${title}". Box-office team will call you within 15 minutes.`);
    setTimeout(() => setReservedAlert(null), 4500);
  };

  return (
    <section className="space-y-6" id="featured-exhibitions-scroll-stack-section">
      {/* Alert toast */}
      {reservedAlert && (
        <div className="fixed bottom-6 left-6 z-50 border-4 border-black bg-[#FFE600] text-black px-5 py-3.5 shadow-[8px_8px_0_var(--shadow-color)] font-mono text-xs font-black flex items-center gap-2.5 animate-bounce">
          <Check className="h-5 w-5 stroke-[3px] text-black" />
          <span>{reservedAlert}</span>
        </div>
      )}

      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-4 border-black pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="bg-black text-[#FFE600] p-1.5 border-2 border-black">
              <Crown className="h-4 w-4" />
            </div>
            <span className="font-mono text-xs uppercase font-black tracking-widest text-black bg-[#FFE600] px-2.5 py-0.5 border-2 border-black shadow-[2px_2px_0_var(--shadow-color)]">
              FEATURED EXHIBITIONS & CURATED EXPERIENCES
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-black uppercase font-display">
            VIP EXPERIENCES & <span className="underline decoration-4 decoration-[#FFE600]">EXHIBITION STACK</span>
          </h2>
          <p className="text-xs font-bold text-neutral-700 max-w-xl">
            Scroll down the interactive stack below to preview private charters, film festivals, IMAX retrospectives, and annual passes.
          </p>
        </div>

        {/* Scroll helper indicator */}
        <div className="hidden sm:flex items-center gap-2 font-mono text-[11px] font-black text-black bg-white border-2 border-black px-3 py-1.5 shadow-[3px_3px_0_var(--shadow-color)]">
          <Sparkles className="h-3.5 w-3.5 text-black" />
          <span>CLICK TABS OR ARROWS TO EXPLORE</span>
        </div>
      </div>

      {/* Dynamic ScrollStack Container */}
      <div className="w-full">
        <ScrollStack
          titles={ALL_EXHIBITIONS.map((e) => e.title.split(' ')[0] + ' ' + (e.title.split(' ')[1] || ''))}
          titlePrefix="Exhibition"
          badge="VIP CURATED DECK"
          showControls={true}
          allowGridView={true}
        >
          {ALL_EXHIBITIONS.map((exp, index) => (
            <ScrollStackItem
              key={exp.id}
              itemClassName="border-4 border-black bg-white text-black p-0 shadow-[8px_8px_0_var(--shadow-color)] overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 h-full min-h-[19rem]">
                
                {/* Left Column: Cover Image & Badges */}
                <div className="lg:col-span-5 relative bg-black overflow-hidden border-b-4 lg:border-b-0 lg:border-r-4 border-black min-h-[180px] lg:min-h-full">
                  <img
                    src={exp.image}
                    alt={exp.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover filter contrast-110 opacity-90 hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-black/60" />
                  
                  {/* Top Badge */}
                  <div className="absolute top-3 left-3 bg-[#FFE600] text-black border-2 border-black px-2.5 py-1 font-mono text-[10px] font-black uppercase shadow-[3px_3px_0_var(--shadow-color)]">
                    {exp.badge}
                  </div>

                  {/* Venue Badge */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 bg-black/85 text-white border border-black p-1.5 font-mono text-[10px] font-black uppercase">
                    <MapPin className="h-3 w-3 text-[#FFE600] shrink-0" />
                    <span className="truncate">{exp.venue}</span>
                  </div>
                </div>

                {/* Right Column: Detailed Experience Information */}
                <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between space-y-4 bg-white">
                  
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-black uppercase bg-black text-white px-2 py-0.5">
                        {exp.category}
                      </span>
                      <span className="font-mono text-sm sm:text-base font-black text-black bg-[#FFE600] px-2.5 py-0.5 border-2 border-black shadow-[2px_2px_0_var(--shadow-color)]">
                        {exp.price}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-black uppercase text-black font-display leading-tight pt-1">
                      {exp.title}
                    </h3>

                    <p className="text-xs sm:text-sm font-bold text-neutral-700 leading-relaxed font-sans">
                      {exp.description}
                    </p>

                    {/* Inclusions checklist */}
                    <div className="pt-2">
                      <div className="text-[10px] font-mono font-black uppercase text-neutral-600 mb-1.5">
                        CURATED HIGHLIGHTS:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {exp.features.map((feat, fIdx) => (
                          <div key={fIdx} className="flex items-center gap-2 text-xs font-mono font-bold text-neutral-900 bg-[#FFFDF0] p-1.5 border border-black/30">
                            <span className="h-2 w-2 bg-black shrink-0" />
                            <span className="truncate">{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action button */}
                  <div className="pt-3 border-t-2 border-black flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] font-black uppercase text-neutral-500 hidden sm:inline">
                      CARD #{index + 1} OF 5 • VIP RESERVATION
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedExperience(exp)}
                      className="w-full sm:w-auto brutalist-btn brutalist-btn-yellow text-xs py-2.5 px-5 gap-2 shadow-[4px_4px_0_var(--shadow-color)]"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>RESERVE PASS / INQUIRE</span>
                      <ArrowRight className="h-4 w-4 stroke-[3px]" />
                    </button>
                  </div>

                </div>

              </div>
            </ScrollStackItem>
          ))}
        </ScrollStack>
      </div>

      {/* Booking Inquiry Modal */}
      <AnimatePresence>
        {selectedExperience && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="brutalist-card-lg max-w-lg w-full p-6 sm:p-8 space-y-5 relative bg-white"
            >
              <div className="flex items-start justify-between border-b-3 border-black pb-3">
                <div>
                  <div className="bg-[#FFE600] text-black border-2 border-black px-2 py-0.5 font-mono text-[10px] font-black uppercase inline-block mb-1">
                    {selectedExperience.badge}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black uppercase text-black font-display leading-tight">
                    {selectedExperience.title}
                  </h3>
                  <p className="text-xs font-mono font-bold text-neutral-600 mt-1">
                    {selectedExperience.venue}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedExperience(null)}
                  className="bg-black text-white hover:bg-[#FF0000] p-1.5 border-2 border-black cursor-pointer transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3 font-mono text-xs font-bold text-black">
                <p className="text-xs sm:text-sm font-sans font-bold text-neutral-700">
                  {selectedExperience.description}
                </p>

                <div className="border-2 border-black bg-[#FFFDF0] p-3.5 space-y-1.5">
                  <div className="font-black text-xs uppercase text-black">
                    Package Privileges Included:
                  </div>
                  {selectedExperience.features.map((f, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-neutral-900">
                      <span className="text-[#00E676] font-black text-sm">✓</span>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-2 border-black bg-[#FFE600] p-3.5">
                  <span className="font-black uppercase">OFFICIAL RATE / PASS:</span>
                  <span className="font-black text-base">{selectedExperience.price}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleInquiry(selectedExperience.title)}
                  className="flex-1 brutalist-btn brutalist-btn-yellow py-3 text-xs font-black gap-2 shadow-[4px_4px_0_var(--shadow-color)]"
                >
                  <Check className="h-4 w-4 stroke-[3px]" />
                  <span>CONFIRM CONCIERGE INQUIRY</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedExperience(null)}
                  className="brutalist-btn brutalist-btn-white py-3 px-4 text-xs font-black"
                >
                  DISMISS
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
