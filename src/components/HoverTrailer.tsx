import React, { useState, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface HoverTrailerProps {
  videoId?: string;
  className?: string;
  children: React.ReactNode;
}

export default function HoverTrailer({ videoId, className = '', children }: HoverTrailerProps) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const timerRef = useRef<number | null>(null);

  const handleEnter = () => {
    if (!videoId) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setPlaying(true), 400);
  };

  const handleLeave = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPlaying(false);
    setMuted(true);
  };

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {children}

      {videoId && playing && (
        <div className="absolute inset-0 z-[30] bg-black">
          <iframe
            key={`${videoId}-${muted}`}
            title="Trailer preview"
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${muted ? 1 : 0}&controls=0&loop=1&playlist=${videoId}&rel=0&playsinline=1&iv_load_policy=3&modestbranding=1&disablekb=1`}
            allow="autoplay; encrypted-media; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="h-full w-full"
            style={{ border: 'none' }}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMuted((m) => !m);
            }}
            title={muted ? 'Turn sound ON' : 'Turn sound OFF'}
            className="absolute bottom-2 right-2 z-10 flex items-center gap-1 bg-black/85 text-[#FFE600] border-2 border-[#FFE600] px-2 py-1 font-mono text-[9px] font-black uppercase cursor-pointer hover:bg-[#FFE600] hover:text-black transition-colors"
          >
            {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
            <span>{muted ? 'Sound Off' : 'Sound On'}</span>
          </button>
        </div>
      )}
    </div>
  );
}