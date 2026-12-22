import React from 'react';
import { Film, User, LogOut, Key, Ticket, Shield } from 'lucide-react';
import { ThreeDLetterSwap } from './ThreeDLetterSwap';

interface HeaderProps {
  selectedHall: string;
  onHallChange: (hall: string) => void;
  user: { name: string; email: string; isAdmin?: boolean } | null;
  onSignOut: () => void;
  onSignInClick: () => void;
  onMyBookingsClick: () => void;
  onAdminClick: () => void;
  onLogoClick: () => void;
}

export default function Header({ 
  selectedHall, 
  onHallChange,
  user,
  onSignOut,
  onSignInClick,
  onMyBookingsClick,
  onAdminClick,
  onLogoClick
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b-2 border-black">
      <div className="w-full mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 py-2.5">
        
        {/* CinePremium Logo that 3D letter swaps into "FOR MOVIES" every once in a while */}
        <button
          type="button"
          onClick={onLogoClick}
          title="Back to Home"
          aria-label="Go to home page"
          className="flex items-center gap-2 group cursor-pointer text-left"
          id="brand-logo-section"
        >
          <div className="flex h-8 w-8 items-center justify-center bg-black text-[#FFE600] border-2 border-black shadow-[2px_2px_0_#000] shrink-0 group-hover:scale-105 transition-transform">
            <Film className="h-4.5 w-4.5 stroke-[2.5px]" />
          </div>
          
          <div className="flex items-center">
            <ThreeDLetterSwap
              text="CINEPREMIUM"
              secondaryText="FOR MOVIES "
              className="text-base sm:text-lg font-black tracking-tight text-black uppercase font-display leading-none"
              staggerDuration={0.035}
              autoInterval={3400}
              trigger="both"
            />
          </div>
        </button>

        {/* Small Login Button / User Controls */}
        <div className="flex items-center gap-2" id="header-user-actions">
          {user ? (
            <div className="flex items-center gap-2">
              {user.isAdmin && (
                <button
                  type="button"
                  onClick={onAdminClick}
                  className="brutalist-btn brutalist-btn-red text-[10px] py-1 px-2.5 gap-1 shadow-[2px_2px_0_#000]"
                >
                  <Shield className="h-3 w-3" />
                  <span className="hidden sm:inline">ADMIN</span>
                </button>
              )}
              <button
                type="button"
                onClick={onMyBookingsClick}
                className="brutalist-btn brutalist-btn-white text-[10px] py-1 px-2.5 gap-1 shadow-[2px_2px_0_#000]"
              >
                <Ticket className="h-3 w-3" />
                <span className="hidden sm:inline">MY TICKETS</span>
              </button>
              <div className="flex items-center gap-1.5 border-2 border-black bg-[#FFE600] px-2 py-1 shadow-[2px_2px_0_#000]">
                <User className="h-3 w-3 text-black" />
                <span className="text-[11px] font-mono font-black text-black uppercase max-w-[90px] truncate">
                  {user.name.split(' ')[0]}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="ml-0.5 text-black hover:text-red-600 transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignInClick}
              className="brutalist-btn brutalist-btn-yellow text-xs py-1 px-3 gap-1.5 shadow-[2px_2px_0_#000]"
              id="header-small-login-btn"
            >
              <Key className="h-3 w-3 stroke-[2.5px]" />
              <span className="font-mono font-black text-[11px]">LOGIN</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
