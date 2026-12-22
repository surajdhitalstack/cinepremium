import React, { useState, ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Layers, LayoutGrid, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import './ScrollStack.css';

export interface ScrollStackItemProps {
  children: ReactNode;
  itemClassName?: string;
}

export const ScrollStackItem: React.FC<ScrollStackItemProps> = ({ children, itemClassName = '' }) => (
  <div className={`scroll-stack-card ${itemClassName}`.trim()}>{children}</div>
);

export interface ScrollStackProps {
  children: ReactNode[];
  className?: string;
  titles?: string[];
  titlePrefix?: string;
  badge?: string;
  showControls?: boolean;
  allowGridView?: boolean;
}

/**
 * Redesigned ScrollStack Component
 * Highly navigable, tactile stacked deck with direct tab controls,
 * next/prev buttons, smooth transitions, and zero obscured/blurred text.
 */
export const ScrollStack: React.FC<ScrollStackProps> = ({
  children,
  className = '',
  titles = [],
  titlePrefix = 'Card',
  badge = 'INTERACTIVE DECK',
  showControls = true,
  allowGridView = true,
}) => {
  const items = React.Children.toArray(children);
  const total = items.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [layoutMode, setLayoutMode] = useState<'stack' | 'grid'>('stack');

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
  };

  if (total === 0) return null;

  return (
    <div className={`space-y-4 w-full ${className}`.trim()}>
      {/* Top Deck Navigation Bar */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-black text-[#FFE600] px-4 py-2.5 border-4 border-black font-mono text-xs font-black shadow-[4px_4px_0_var(--shadow-color)]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 bg-[#00E676] rounded-full animate-ping" />
            <span className="text-white uppercase tracking-wider">{badge}</span>
            <span className="bg-[#FFE600] text-black px-2 py-0.5 border border-black font-black text-[10px]">
              {currentIndex + 1} OF {total}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            {allowGridView && (
              <div className="flex items-center border-2 border-[#FFE600] bg-black p-0.5">
                <button
                  type="button"
                  onClick={() => setLayoutMode('stack')}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-black uppercase transition-colors cursor-pointer ${
                    layoutMode === 'stack'
                      ? 'bg-[#FFE600] text-black'
                      : 'bg-black text-white hover:text-[#FFE600]'
                  }`}
                  title="Interactive Stack Deck"
                >
                  <Layers className="h-3 w-3" />
                  <span>Deck</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode('grid')}
                  className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-black uppercase transition-colors cursor-pointer ${
                    layoutMode === 'grid'
                      ? 'bg-[#FFE600] text-black'
                      : 'bg-black text-white hover:text-[#FFE600]'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="h-3 w-3" />
                  <span>All</span>
                </button>
              </div>
            )}

            {/* Prev / Next step buttons */}
            {layoutMode === 'stack' && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="bg-white text-black p-1.5 border-2 border-black hover:bg-[#FFE600] transition-colors cursor-pointer shadow-[2px_2px_0_var(--shadow-color)] active:translate-x-0.5 active:translate-y-0.5"
                  title="Previous Card"
                  aria-label="Previous Card"
                >
                  <ChevronLeft className="h-4 w-4 stroke-[3px]" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="bg-white text-black p-1.5 border-2 border-black hover:bg-[#FFE600] transition-colors cursor-pointer shadow-[2px_2px_0_var(--shadow-color)] active:translate-x-0.5 active:translate-y-0.5"
                  title="Next Card"
                  aria-label="Next Card"
                >
                  <ChevronRight className="h-4 w-4 stroke-[3px]" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Direct Clickable Tabs / Chips */}
      {layoutMode === 'stack' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {items.map((_, idx) => {
            const isCurrent = idx === currentIndex;
            const titleLabel = titles[idx] || `${titlePrefix} #${idx + 1}`;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`px-3 py-1.5 font-mono text-[11px] font-black uppercase border-2 border-black whitespace-nowrap transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-[#FFE600] text-black shadow-[3px_3px_0_var(--shadow-color)] -translate-y-0.5'
                    : 'bg-white text-neutral-800 hover:bg-neutral-100 shadow-[2px_2px_0_var(--shadow-color)]'
                }`}
              >
                <span className="mr-1.5 opacity-70">[{String(idx + 1).padStart(2, '0')}]</span>
                <span>{titleLabel}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Content Area */}
      {layoutMode === 'stack' ? (
        <div className="relative w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 20, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.98 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="w-full"
            >
              {items[currentIndex]}
            </motion.div>
          </AnimatePresence>

          {/* Quick Step Indicators */}
          <div className="flex items-center justify-between pt-3 font-mono text-[10px] font-black uppercase text-neutral-600">
            <span>TIP: CLICK TABS OR USE ARROWS TO JUMP BETWEEN CARDS</span>
            <div className="flex items-center gap-1">
              {items.map((_, i) => (
                <span
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`h-2.5 transition-all cursor-pointer border border-black ${
                    i === currentIndex ? 'w-8 bg-[#FFE600]' : 'w-2.5 bg-neutral-300 hover:bg-neutral-400'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Grid Layout Mode */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((item, idx) => (
            <div key={idx} className="w-full">
              {item}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScrollStack;
