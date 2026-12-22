import React, { useState, useCallback } from 'react';
import { Star, Check, Play, Film, Clock, ArrowRight, LayoutGrid, Layers, Info } from 'lucide-react';
import { Movie } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ScrollStack, ScrollStackItem } from './ScrollStack';
import HoverTrailer from './HoverTrailer';

interface MovieGridProps {
  selectedMovieId: string;
  onMovieSelect: (id: string) => void;
  movies: Movie[];
}

export default function MovieGrid({ selectedMovieId, onMovieSelect, movies }: MovieGridProps) {
  const [viewLayout, setViewLayout] = useState<'grid' | 'stack'>('grid');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'NEPALI' | 'FOREIGN'>('ALL');
  const [hoveredMovieId, setHoveredMovieId] = useState<string | null>(null);

  const handleMouseEnter = useCallback((movieId: string) => {
    setHoveredMovieId(movieId);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredMovieId(null);
  }, []);

  const nepaliCount = movies.filter(m => m.language.toLowerCase().includes('nepali')).length;
  const foreignCount = movies.filter(m => !m.language.toLowerCase().includes('nepali')).length;

  const filteredMovies = movies.filter((m) => {
    if (categoryFilter === 'NEPALI') return m.language.toLowerCase().includes('nepali');
    if (categoryFilter === 'FOREIGN') return !m.language.toLowerCase().includes('nepali');
    return true;
  });

  return (
    <section className="space-y-6" id="now-showing-grid-section">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-4 border-black pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="bg-black text-[#FFE600] p-1.5 border-2 border-black">
              <Film className="h-4 w-4" />
            </div>
            <span className="font-mono text-xs uppercase font-black tracking-widest text-black bg-[#FFE600] px-2.5 py-0.5 border-2 border-black shadow-[2px_2px_0_var(--shadow-color)]">
              SCREENING CATALOG
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-black uppercase font-display">
            CURRENTLY SCREENING <span className="underline decoration-4 decoration-[#FFE600]">TITLES</span>
          </h2>
          <p className="text-xs font-bold text-neutral-700 max-w-xl">
            Currently running box office titles across Nepal multiplexes. Choose between the classic high-speed poster grid or the interactive spotlight deck.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center border-2 border-black bg-white p-0.5 shadow-[3px_3px_0_var(--shadow-color)]">
            <button type="button" onClick={() => setCategoryFilter('ALL')}
              className={`px-2.5 py-1 font-mono text-[11px] font-black uppercase transition-colors cursor-pointer ${categoryFilter === 'ALL' ? 'bg-black text-[#FFE600]' : 'bg-white text-black hover:bg-neutral-100'}`}>
              All ({movies.length})
            </button>
            <button type="button" onClick={() => setCategoryFilter('NEPALI')}
              className={`px-2.5 py-1 font-mono text-[11px] font-black uppercase transition-colors cursor-pointer ${categoryFilter === 'NEPALI' ? 'bg-black text-[#FFE600]' : 'bg-white text-black hover:bg-neutral-100'}`}>
              Nepali ({nepaliCount})
            </button>
            <button type="button" onClick={() => setCategoryFilter('FOREIGN')}
              className={`px-2.5 py-1 font-mono text-[11px] font-black uppercase transition-colors cursor-pointer ${categoryFilter === 'FOREIGN' ? 'bg-black text-[#FFE600]' : 'bg-white text-black hover:bg-neutral-100'}`}>
              Foreign ({foreignCount})
            </button>
          </div>

          <div className="flex items-center border-2 border-black bg-white p-0.5 shadow-[3px_3px_0_var(--shadow-color)]">
            <button type="button" onClick={() => setViewLayout('grid')}
              className={`flex items-center gap-1.5 px-3 py-1 font-mono text-[11px] font-black uppercase transition-colors cursor-pointer ${viewLayout === 'grid' ? 'bg-black text-[#FFE600]' : 'bg-white text-black hover:bg-neutral-100'}`}
              title="Grid View">
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
            <button type="button" onClick={() => setViewLayout('stack')}
              className={`flex items-center gap-1.5 px-3 py-1 font-mono text-[11px] font-black uppercase transition-colors cursor-pointer ${viewLayout === 'stack' ? 'bg-black text-[#FFE600]' : 'bg-white text-black hover:bg-neutral-100'}`}
              title="Interactive Deck View">
              <Layers className="h-3.5 w-3.5" />
              <span>Deck</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      {viewLayout === 'stack' ? (
        <div className="w-full">
          <ScrollStack
            titles={filteredMovies.map((m) => m.title)}
            titlePrefix="Film"
            badge="INTERACTIVE FILM DECK"
            showControls={true}
            allowGridView={false}
          >
            {filteredMovies.map((movie, index) => {
              const isActive = movie.id === selectedMovieId;
              const isHovered = hoveredMovieId === movie.id;
              return (
                <ScrollStackItem
                  key={movie.id}
                  itemClassName={`border-4 border-black text-black p-0 shadow-[8px_8px_0_var(--shadow-color)] overflow-hidden transition-colors ${isActive ? 'bg-[#FFFDF0]' : 'bg-white'}`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 h-full min-h-[22rem] md:min-h-[20rem]">
                    {/* Left Column: Poster + Inline Hover Trailer */}
                    <div
                      className="md:col-span-5 relative bg-black overflow-hidden border-b-4 md:border-b-0 md:border-r-4 border-black min-h-[220px] sm:min-h-[250px] md:min-h-full"
                      onMouseEnter={() => handleMouseEnter(movie.id)}
                      onMouseLeave={handleMouseLeave}
                    >
                      <HoverTrailer videoId={movie.trailer} className="h-full w-full">
                        <img
                          src={movie.image}
                          alt={movie.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000'; }}
                          className="h-full w-full object-cover object-center filter contrast-105 brightness-95 hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent md:bg-gradient-to-r md:from-transparent md:to-black/50 z-[11] pointer-events-none" />
                        <div className="absolute top-3 right-3 flex items-center gap-1 bg-[#FFE600] text-black border-2 border-black px-2.5 py-1 font-mono text-xs font-black shadow-[3px_3px_0_var(--shadow-color)] z-[11]">
                          <Star className="h-3.5 w-3.5 fill-black text-black" />
                          <span>{movie.rating} ★</span>
                        </div>
                        <div className="absolute top-3 left-3 bg-black text-white border-2 border-white px-2 py-0.5 font-mono text-[10px] font-black uppercase shadow-[2px_2px_0_var(--shadow-color)] z-[11]">
                          {movie.language.includes('IMAX') ? 'IMAX 3D' : movie.language.includes('Atmos') ? 'DOLBY ATMOS' : 'LASER 4K'}
                        </div>
                        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/90 text-white border border-white/50 px-2 py-1 font-mono text-[10px] font-black uppercase z-[11]">
                          <Clock className="h-3 w-3 text-[#FFE600]" />
                          <span>{movie.duration} MIN RUNTIME</span>
                        </div>
                        {movie.trailer && (
                          <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black text-[#FFE600] border-2 border-[#FFE600] px-2 py-1 font-mono text-[9px] font-black uppercase z-[11]">
                            <Play className="h-3 w-3 fill-current" />
                            <span>HOVER TO PLAY</span>
                          </div>
                        )}
                      </HoverTrailer>
                    </div>

                    {/* Right Column */}
                    <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between space-y-4 bg-white">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-black uppercase bg-[#FFE600] text-black px-2 py-0.5 border border-black">{movie.language}</span>
                          <span className="font-mono text-xs font-black text-neutral-600">FILM #{index + 1} OF {filteredMovies.length}</span>
                        </div>
                        <h3 className="text-xl sm:text-2xl lg:text-3xl font-black uppercase text-black font-display leading-tight pt-1">{movie.title}</h3>
                        <div className="font-mono text-xs font-bold text-neutral-800">GENRE: <span className="text-black font-black uppercase">{movie.genre}</span></div>
                        <p className="text-xs sm:text-sm font-bold text-neutral-700 leading-relaxed font-sans line-clamp-3">{movie.description}</p>
                      </div>
                      <div className="pt-4 border-t-2 border-black flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-mono font-black text-black">
                          <Info className="h-4 w-4 text-black" />
                          <span>SELECT TO VIEW SEAT MAP</span>
                        </div>
                        <button type="button"
                          onClick={() => onMovieSelect(movie.id)}
                          className={`brutalist-btn text-xs py-2 px-4 gap-2 ${isActive ? 'brutalist-btn-yellow shadow-[4px_4px_0_var(--shadow-color)]' : 'brutalist-btn-black hover:bg-[#FFE600] hover:text-black shadow-[4px_4px_0_var(--shadow-color)]'}`}>
                          {isActive ? (<><Check className="h-4 w-4 stroke-[3px]" /><span>CURRENTLY SELECTED</span></>) : (<><Play className="h-3.5 w-3.5 fill-current" /><span>SELECT THIS MOVIE</span><ArrowRight className="h-4 w-4 stroke-[3px]" /></>)}
                        </button>
                      </div>
                    </div>
                  </div>
                </ScrollStackItem>
              );
            })}
          </ScrollStack>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {filteredMovies.map((movie, index) => {
              const isActive = movie.id === selectedMovieId;
              const isHovered = hoveredMovieId === movie.id;
              return (
                <motion.div
                  key={movie.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                  onClick={() => onMovieSelect(movie.id)}
                  onMouseEnter={() => handleMouseEnter(movie.id)}
                  onMouseLeave={handleMouseLeave}
                  className={`group relative flex flex-col border-4 border-black cursor-pointer select-none transition-all duration-150 ${isActive ? 'bg-[#FFE600] shadow-[10px_10px_0_var(--shadow-color)] -translate-x-1 -translate-y-1' : 'bg-white shadow-[6px_6px_0_var(--shadow-color)] hover:shadow-[10px_10px_0_var(--shadow-color)] hover:-translate-x-1 hover:-translate-y-1'}`}
                >
                  {/* Poster with inline hover-play trailer */}
                  <HoverTrailer videoId={movie.trailer} className="relative aspect-[10/14] overflow-hidden bg-black border-b-4 border-black">
                    <img
                      src={movie.image}
                      alt={movie.title}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000'; }}
                      className="h-full w-full object-cover filter contrast-110 brightness-95 group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                    {/* Rating Badge */}
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-[#FFE600] text-black border-2 border-black px-2 py-0.5 font-mono text-xs font-black shadow-[2px_2px_0_var(--shadow-color)] z-[11]">
                      <Star className="h-3 w-3 fill-black text-black" />
                      <span>{movie.rating}</span>
                    </div>
                    {/* Format Tag */}
                    <div className="absolute bottom-2.5 left-2.5 bg-black text-white border-2 border-white px-2 py-0.5 font-mono text-[9px] font-black uppercase shadow-[2px_2px_0_var(--shadow-color)] z-[11]">
                      {movie.language.includes('IMAX') ? 'IMAX 3D' : movie.language.includes('Atmos') ? 'ATMOS 3D' : 'LASER 2D'}
                    </div>
                    {/* Hover Play HUD */}
                    {!isHovered && movie.trailer && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-[12]">
                        <div className="flex h-12 w-12 items-center justify-center bg-[#FFE600] text-black border-3 border-black shadow-[4px_4px_0_var(--shadow-color)]">
                          <Play className="h-6 w-6 fill-black ml-0.5" />
                        </div>
                      </div>
                    )}
                    {isHovered && movie.trailer && (
                      <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 bg-black text-[#FFE600] border-2 border-[#FFE600] px-2 py-0.5 font-mono text-[8px] font-black uppercase z-[31]">
                        <Play className="h-2.5 w-2.5 fill-current" />
                        <span>PLAYING</span>
                      </div>
                    )}
                  </HoverTrailer>
                  {/* Info */}
                  <div className="flex flex-1 flex-col p-4 justify-between space-y-3">
                    <div>
                      <h3 className="text-sm font-black uppercase leading-tight line-clamp-1 font-display text-black">{movie.title}</h3>
                      <p className="text-[11px] font-mono font-bold text-neutral-800 line-clamp-1 mt-1">{movie.genre}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t-2 border-black font-mono text-[10px] font-black">
                      <span className="bg-black text-white px-1.5 py-0.5">{movie.duration} MIN</span>
                      {isActive ? (
                        <span className="flex items-center gap-1 bg-black text-[#FFE600] px-2 py-0.5 border border-black"><Check className="h-3 w-3 stroke-[4px]" /><span>SELECTED</span></span>
                      ) : (
                        <span className="text-neutral-600 group-hover:text-black uppercase">CLICK TO SELECT</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}