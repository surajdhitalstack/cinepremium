import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Star, Clock, Ticket, Volume2 } from 'lucide-react';
import { Movie } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import HoverTrailer from './HoverTrailer';

interface NowShowingCarouselProps {
  selectedMovieId: string;
  onMovieSelect: (id: string) => void;
  movies: Movie[];
}

export default function NowShowingCarousel({
  selectedMovieId,
  onMovieSelect,
  movies,
}: NowShowingCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isHovering, setIsHovering] = useState<boolean>(false);
  const autoplayTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const matchedIndex = movies.findIndex((m) => m.id === selectedMovieId);
    if (matchedIndex !== -1 && matchedIndex !== currentIndex) {
      setCurrentIndex(matchedIndex);
    }
  }, [selectedMovieId, movies]);

  useEffect(() => {
    if (autoplayTimer.current) clearInterval(autoplayTimer.current);
    if (isPlaying && !isHovering && movies.length > 0) {
      autoplayTimer.current = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % movies.length);
      }, 4500);
    }
    return () => { if (autoplayTimer.current) clearInterval(autoplayTimer.current); };
  }, [isPlaying, isHovering, movies]);

  const handleDotClick = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(index);
  };

  const activeMovie = movies[currentIndex] || movies[0];

  const handleSelectMovie = () => {
    if (!activeMovie) return;
    onMovieSelect(activeMovie.id);
  };

  if (!activeMovie) {
    return (
      <div className="h-40 flex items-center justify-center bg-black text-[#FFE600] uppercase font-mono font-bold text-xs border-b-2 border-black">
        NO EXHIBITIONS IN SYSTEM
      </div>
    );
  }

  const isOuterSelected = selectedMovieId === activeMovie.id;

  return (
    <section 
      className="relative w-full h-[calc(100vh-48px)] min-h-[500px] bg-black border-b-2 border-black group/carousel overflow-hidden" 
      id="now-showing-spotlight-autoplay-carousel"
    >
      <div className="relative h-full w-full flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeMovie.id}
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.01 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 h-full w-full cursor-pointer"
            onClick={handleSelectMovie}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            {/* Landscape backdrop with inline hover-play trailer */}
            <HoverTrailer videoId={activeMovie.trailer} className="absolute inset-0 h-full w-full">
              <img
                src={activeMovie.backdrop || activeMovie.image}
                alt={activeMovie.title}
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = activeMovie.image; }}
                className="h-full w-full object-cover object-center filter contrast-105 brightness-[0.75]"
                referrerPolicy="no-referrer"
              />

              {/* Hover hint */}
              {activeMovie.trailer && isHovering && (
                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/85 text-[#FFE600] border-2 border-[#FFE600] px-2 py-1 font-mono text-[9px] font-black uppercase z-[31]">
                  <Volume2 className="h-3 w-3" />
                  <span>TRAILER PLAYING</span>
                </div>
              )}
            </HoverTrailer>

            {/* Gradient overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent z-[15] pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/25 to-transparent z-[15] pointer-events-none" />

            {/* Content card */}
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 md:left-8 max-w-lg z-[16] space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="bg-[#FFE600] text-black border border-black px-2 py-0.5 text-[9px] font-mono font-black uppercase shadow-[1.5px_1.5px_0_var(--shadow-color)]">★ SPOTLIGHT</span>
                <div className="bg-white text-black border border-black flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-black font-mono shadow-[1.5px_1.5px_0_var(--shadow-color)]">
                  <Star className="h-3 w-3 fill-[#FFE600] text-black" />
                  <span>{activeMovie.rating}/10</span>
                </div>
                <div className="bg-black text-white border border-white flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-black font-mono shadow-[1.5px_1.5px_0_#FFE600]">
                  <Clock className="h-3 w-3 text-[#FFE600]" />
                  <span>{activeMovie.duration}M</span>
                </div>
                <span className="bg-[#00F0FF] text-black border border-black px-1.5 py-0.5 text-[9px] font-mono font-black uppercase shadow-[1.5px_1.5px_0_var(--shadow-color)]">{activeMovie.language}</span>
              </div>

              <div className="inline-block bg-white border-2 border-black px-2.5 py-1 shadow-[2.5px_2.5px_0_var(--shadow-color)]">
                <h1 className="text-sm sm:text-base md:text-lg font-black tracking-tight text-black uppercase font-display leading-tight">{activeMovie.title}</h1>
              </div>

              <div className="bg-black/90 border border-white text-white p-2 max-w-md shadow-[2.5px_2.5px_0_#FFE600]">
                <p className="text-[11px] font-medium leading-relaxed line-clamp-2 text-neutral-200">{activeMovie.description}</p>
                <div className="mt-1 font-mono text-[9px] text-[#FFE600] font-black uppercase tracking-wider">GENRE: {activeMovie.genre}</div>
              </div>

              <div className="pt-1 flex items-center gap-2">
                <button type="button"
                  onClick={(e) => { e.stopPropagation(); handleSelectMovie(); }}
                  className={`brutalist-btn text-[11px] py-1.5 px-3 gap-1.5 shadow-[2px_2px_0_var(--shadow-color)] ${isOuterSelected ? 'brutalist-btn-green' : 'brutalist-btn-yellow'}`}>
                  <Ticket className="h-3 w-3 stroke-[2.5px]" />
                  <span className="font-bold">{isOuterSelected ? 'SELECTED (CHOOSE TIME BELOW)' : 'BOOK SEATS'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Carousel Controls */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 border-2 border-black bg-white p-1 shadow-[2px_2px_0_var(--shadow-color)] z-20">
        <button type="button" onClick={(e) => { e.stopPropagation(); setIsPlaying(!isPlaying); }}
          className="p-1 bg-black text-white hover:bg-[#FFE600] hover:text-black transition-colors border border-black cursor-pointer"
          title={isPlaying ? "Pause Slideshow" : "Play Slideshow"}>
          {isPlaying ? <Pause className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current" />}
        </button>
        <div className="flex gap-1 px-0.5">
          {movies.map((movie, idx) => (
            <button key={movie.id} type="button" onClick={(e) => handleDotClick(idx, e)}
              className={`h-3 w-3 border border-black transition-all cursor-pointer ${idx === currentIndex ? 'bg-[#FFE600] scale-110 shadow-[1px_1px_0_var(--shadow-color)]' : 'bg-neutral-300 hover:bg-neutral-400'}`}
              title={`Go to slide ${idx + 1}`} />
          ))}
        </div>
      </div>

      {/* Scroll Down Prompt */}
      <div onClick={handleSelectMovie}
        className="absolute bottom-3 right-4 sm:right-6 hidden sm:flex items-center gap-1.5 bg-black/90 text-white border border-white/40 px-2 py-1 cursor-pointer hover:bg-[#FFE600] hover:text-black hover:border-black transition-colors z-20 shadow-[2px_2px_0_var(--shadow-color)]">
        <span className="text-[10px] font-mono font-black uppercase tracking-wider">SHOWTIMES & SEATS ↓</span>
      </div>
    </section>
  );
}
