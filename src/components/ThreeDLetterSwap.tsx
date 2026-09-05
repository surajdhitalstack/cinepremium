import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export interface ThreeDLetterSwapProps {
  /**
   * The primary text to display (e.g. "CINEPREMIUM").
   */
  text?: string;
  label?: string;
  /**
   * The secondary text to swap to in 3D (e.g. "FOR MOVIES ").
   */
  secondaryText?: string;
  swapText?: string;
  hoverText?: string;
  /**
   * Additional container class names.
   */
  className?: string;
  /**
   * Delay multiplier between consecutive letters in seconds.
   * @default 0.035
   */
  staggerDuration?: number;
  /**
   * Auto interval in milliseconds.
   * @default 3600
   */
  autoInterval?: number;
  /**
   * Trigger mode ('hover' | 'auto' | 'both').
   * @default 'both'
   */
  trigger?: 'hover' | 'auto' | 'both';
  /**
   * 3D perspective.
   * @default 800
   */
  perspective?: number;
}

export const ThreeDLetterSwap: React.FC<ThreeDLetterSwapProps> = ({
  text = 'CINEPREMIUM',
  label,
  secondaryText = 'FOR MOVIES ',
  swapText,
  hoverText,
  className = '',
  staggerDuration = 0.035,
  autoInterval = 3600,
  trigger = 'both',
  perspective = 800,
}) => {
  const primary = (text || label || 'CINEPREMIUM').trim();
  const secondary = (secondaryText || swapText || hoverText || 'FOR MOVIES ').padEnd(primary.length, ' ');

  const primaryChars = primary.split('');
  const secondaryChars = secondary.slice(0, primary.length).split('');

  const [isSwapped, setIsSwapped] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (trigger === 'hover') return;

    const timer = setInterval(() => {
      if (!isHovered) {
        setIsSwapped((prev) => !prev);
      }
    }, autoInterval);

    return () => clearInterval(timer);
  }, [trigger, autoInterval, isHovered]);

  const activeState = isHovered || isSwapped;

  return (
    <span
      className={cn(
        'relative inline-flex items-center select-none cursor-pointer leading-none font-black font-display text-black uppercase',
        className
      )}
      style={{ perspective: `${perspective}px` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label={activeState ? secondary.trim() : primary}
    >
      {primaryChars.map((char, index) => {
        const secChar = secondaryChars[index] ?? ' ';
        const delay = index * staggerDuration;

        // Visual branding styling:
        // CINE (0-3) vs PREMIUM (4-10)
        const isPrimaryAccent = index >= 4;
        // FOR (0-2), space (3), MOVIES (4-9), space (10)
        const isSecondaryAccent = index >= 4 && index <= 9;
        const isSecSpace = secChar === ' ';

        return (
          <span
            key={index}
            className={cn(
              'relative inline-flex items-center justify-center overflow-visible text-center min-w-[0.58em]',
              index === 3 && activeState ? 'w-[0.45em]' : '',
              index === 10 && activeState ? 'w-0 opacity-0' : ''
            )}
            style={{
              transformStyle: 'preserve-3d',
              height: '1.35em',
              lineHeight: '1.35em',
            }}
          >
            {/* Primary Face: CINEPREMIUM */}
            <motion.span
              animate={{
                rotateX: activeState ? -90 : 0,
                y: activeState ? '-85%' : '0%',
                opacity: activeState ? 0 : 1,
              }}
              transition={{
                duration: 0.38,
                delay,
                ease: [0.34, 1.56, 0.64, 1],
              }}
              className={cn(
                'inline-block origin-bottom font-black text-black select-none tracking-normal',
                isPrimaryAccent && 'bg-[#FFE600] px-0.5 border-y-2 border-r-2 border-black first:border-l-2'
              )}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              {char}
            </motion.span>

            {/* Secondary Face: FOR MOVIES */}
            <motion.span
              animate={{
                rotateX: activeState ? 0 : 90,
                y: activeState ? '0%' : '85%',
                opacity: activeState ? 1 : 0,
              }}
              transition={{
                duration: 0.38,
                delay,
                ease: [0.34, 1.56, 0.64, 1],
              }}
              className={cn(
                'absolute inset-0 inline-flex items-center justify-center origin-top font-black text-black select-none tracking-normal',
                isSecondaryAccent && 'bg-[#FFE600] text-black px-0.5 border-y-2 border-r-2 border-black first:border-l-2',
                !isSecondaryAccent && !isSecSpace && 'text-black'
              )}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              {isSecSpace ? '\u00A0' : secChar}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
};

export default ThreeDLetterSwap;
