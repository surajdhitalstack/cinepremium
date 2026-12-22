import React, { useState, useEffect } from 'react';
import { 
  X, Plus, Trash2, Film, Search, DollarSign, Ticket, 
  TrendingUp, Video, Loader2, AlertCircle, RefreshCw, Check, Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Movie } from '../types';
import BookedSeats from './BookedSeats';

interface TicketRecord {
  ticketId: string;
  movieId: string;
  movieTitle: string;
  hall: string;
  slot: string;
  seats: string[];
  totalPrice: number;
  paymentMethod: string;
  createdAt: string;
  userEmail: string;
  userName: string;
}

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMoviesUpdated: () => void;
}

export default function AdminPanelModal({ isOpen, onClose, onMoviesUpdated }: AdminPanelModalProps) {
  const adminHeaders = () => {
    const token = localStorage.getItem('cinepremium_token') || '';
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  };

  const [activeTab, setActiveTab] = useState<'MOVIES' | 'TRANSACTIONS' | 'STATS' | 'SEATS'>('STATS');
  
  // Movie management states
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loadingMovies, setLoadingMovies] = useState<boolean>(false);
  const [deletingMovieId, setDeletingMovieId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  
  // Add Movie Form states
  const [newMovieTitle, setNewMovieTitle] = useState('');
  const [newMovieGenre, setNewMovieGenre] = useState('');
  const [newMovieRating, setNewMovieRating] = useState('8.5');
  const [newMovieDuration, setNewMovieDuration] = useState('140');
  const [newMovieLanguage, setNewMovieLanguage] = useState('Nepali (2D)');
  const [newMovieImage, setNewMovieImage] = useState('');
  const [newMovieDescription, setNewMovieDescription] = useState('');
  const [newMovieGradient, setNewMovieGradient] = useState('from-amber-600/30 to-slate-950/90');
  const [addSuccess, setAddSuccess] = useState(false);
  const [addError, setAddError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Tickets states
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [loadingTickets, setLoadingTickets] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPaymentMethod, setFilterPaymentMethod] = useState('ALL');

  // Load Movies
  const fetchMovies = () => {
    setLoadingMovies(true);
    fetch('/api/movies')
      .then(res => res.json())
      .then(data => {
        setMovies(data.movies || []);
      })
      .catch(err => console.error("Error loading movies for admin:", err))
      .finally(() => setLoadingMovies(false));
  };

  // Load Tickets
  const fetchTickets = () => {
    setLoadingTickets(true);
    fetch('/api/admin/all-tickets', { headers: { 'Authorization': `Bearer ${localStorage.getItem('cinepremium_token') || ''}` } })
      .then(res => res.json())
      .then(data => {
        setTickets(data.tickets || []);
      })
      .catch(err => console.error("Error loading admin tickets:", err))
      .finally(() => setLoadingTickets(false));
  };

  useEffect(() => {
    if (isOpen) {
      fetchMovies();
      fetchTickets();
    }
  }, [isOpen]);

  const handleAddMovie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMovieTitle || !newMovieGenre || !newMovieDuration || !newMovieImage || !newMovieDescription) {
      setAddError('Please complete all required fields.');
      return;
    }

    setSubmitting(true);
    setAddError('');
    setAddSuccess(false);

    const moviePayload = {
      title: newMovieTitle,
      genre: newMovieGenre,
      rating: parseFloat(newMovieRating) || 8.5,
      duration: parseInt(newMovieDuration) || 120,
      language: newMovieLanguage,
      image: newMovieImage,
      description: newMovieDescription,
      gradient: newMovieGradient
    };

    fetch('/api/movies', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify(moviePayload)
    })
      .then(res => {
        if (!res.ok) throw new Error('Insertion failed');
        return res.json();
      })
      .then(data => {
        setAddSuccess(true);
        setNewMovieTitle('');
        setNewMovieGenre('');
        setNewMovieRating('8.5');
        setNewMovieDuration('140');
        setNewMovieLanguage('Nepali (2D)');
        setNewMovieGradient('from-amber-600/30 to-slate-950/90');
        setNewMovieImage('');
        setNewMovieDescription('');
        fetchMovies();
        onMoviesUpdated();
        setTimeout(() => setAddSuccess(false), 3000);
      })
      .catch(err => {
        setAddError('Error storing movie. Please try again.');
        console.error(err);
      })
      .finally(() => setSubmitting(false));
  };

  const handleDeleteMovie = (id: string) => {
    setDeletingMovieId(id);
    setConfirmDeleteId(null);
    fetch(`/api/movies/${id}`, {
      method: 'DELETE',
      headers: adminHeaders()
    })
      .then(res => {
        if (!res.ok) throw new Error('Deletion failed');
        return res.json();
      })
      .then(() => {
        fetchMovies();
        onMoviesUpdated();
      })
      .catch(err => {
        setAddError('Error deleting movie. Please try again.');
        console.error("Error deleting movie:", err);
      })
      .finally(() => setDeletingMovieId(null));
  };

  const handleResetMovies = () => {
    if (!window.confirm("Reset movie catalog to the 9 official titles?")) return;
    setLoadingMovies(true);
    fetch('/api/movies/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('cinepremium_token') || ''}` }
    })
      .then(res => res.json())
      .then(() => {
        fetchMovies();
        onMoviesUpdated();
      })
      .catch(err => console.error("Error resetting movies:", err))
      .finally(() => setLoadingMovies(false));
  };

  const totalRevenue = tickets.reduce((sum, t) => sum + Number(t.totalPrice), 0);
  const totalTickets = tickets.reduce((sum, t) => sum + t.seats.length, 0);

  const filteredTickets = tickets.filter(t => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      t.ticketId.toLowerCase().includes(query) ||
      t.movieTitle.toLowerCase().includes(query) ||
      t.userEmail.toLowerCase().includes(query) ||
      t.userName.toLowerCase().includes(query);
    
    const matchesMethod = filterPaymentMethod === 'ALL' || t.paymentMethod.toUpperCase() === filterPaymentMethod;
    
    return matchesSearch && matchesMethod;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 p-4 flex items-center justify-center min-h-screen">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="brutalist-card-lg w-full max-w-5xl overflow-hidden flex flex-col max-h-[90vh] relative"
        id="cinema-administrative-terminal"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 border-b-4 border-black bg-[#FFE600] gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-black text-[#FFE600] p-2 border-2 border-black">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black uppercase text-black font-display tracking-tight leading-none">
                ADMINISTRATIVE TERMINAL
              </h3>
              <p className="text-[10px] text-black font-mono font-bold uppercase tracking-wider mt-0.5">
                CinePremium Central Command Matrix
              </p>
            </div>
          </div>
          
          {/* Main Hub Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('STATS')}
              className={`brutalist-btn text-xs py-1.5 px-3 ${
                activeTab === 'STATS' ? 'brutalist-btn-black' : 'brutalist-btn-white'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('SEATS')}
              className={`brutalist-btn text-xs py-1.5 px-3 ${
                activeTab === 'SEATS' ? 'brutalist-btn-black' : 'brutalist-btn-white'
              }`}
            >
              Seats
            </button>
            <button
              onClick={() => setActiveTab('MOVIES')}
              className={`brutalist-btn text-xs py-1.5 px-3 ${
                activeTab === 'MOVIES' ? 'brutalist-btn-black' : 'brutalist-btn-white'
              }`}
            >
              Movies ({movies.length})
            </button>
            <button
              onClick={() => setActiveTab('TRANSACTIONS')}
              className={`brutalist-btn text-xs py-1.5 px-3 ${
                activeTab === 'TRANSACTIONS' ? 'brutalist-btn-black' : 'brutalist-btn-white'
              }`}
            >
              Ledger ({tickets.length})
            </button>
          </div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 sm:static bg-black text-white hover:bg-[#FF0000] p-1.5 border-2 border-black cursor-pointer transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Workspace Body */}
        <div className="flex-grow overflow-y-auto p-6 bg-[#F4F0EA]">
          <AnimatePresence mode="wait">
            
            {/* TAB 1: OVERVIEW / STATS */}
            {activeTab === 'STATS' && (
              <motion.div
                key="stats-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="brutalist-card p-6 bg-white space-y-2">
                    <span className="text-[10px] font-mono font-black text-neutral-500 uppercase tracking-widest block">
                      GROSS REVENUE
                    </span>
                    <h4 className="text-3xl font-black font-mono text-black">
                      NRs. {totalRevenue.toLocaleString()}
                    </h4>
                    <div className="flex items-center gap-1 text-[#00E676] bg-black px-2 py-0.5 border border-black text-[10px] font-mono font-black uppercase inline-block">
                      <TrendingUp className="h-3 w-3 inline mr-1" />
                      <span>REAL-TIME AUDIT</span>
                    </div>
                  </div>

                  <div className="brutalist-card p-6 bg-[#FFE600] space-y-2">
                    <span className="text-[10px] font-mono font-black text-black uppercase tracking-widest block">
                      TICKETS DISPENSED
                    </span>
                    <h4 className="text-3xl font-black font-mono text-black">
                      {totalTickets} SEATS
                    </h4>
                    <div className="text-[10px] font-mono font-black text-black uppercase">
                      Across {tickets.length} individual bookings
                    </div>
                  </div>

                  <div className="brutalist-card p-6 bg-white space-y-2">
                    <span className="text-[10px] font-mono font-black text-neutral-500 uppercase tracking-widest block">
                      ACTIVE CATALOG
                    </span>
                    <h4 className="text-3xl font-black font-mono text-black">
                      {movies.length} TITLES
                    </h4>
                    <div className="text-[10px] font-mono font-black text-neutral-600 uppercase">
                      Modify screenings dynamically
                    </div>
                  </div>
                </div>

                {/* Sub audit logs */}
                <div className="brutalist-card p-6 space-y-4 bg-white">
                  <div className="flex items-center justify-between border-b-2 border-black pb-3">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-black font-mono">
                        RECENT RESERVATION ACTIVITY
                      </h4>
                      <p className="text-[10px] text-neutral-600 font-mono">
                        Live transactions from database
                      </p>
                    </div>
                    <button 
                      onClick={fetchTickets}
                      className="brutalist-btn brutalist-btn-yellow text-[10px] py-1 px-2.5 gap-1.5"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>REFRESH</span>
                    </button>
                  </div>

                  {loadingTickets ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-6 w-6 text-black animate-spin" />
                    </div>
                  ) : tickets.length === 0 ? (
                    <p className="text-xs text-neutral-500 py-8 text-center font-mono font-bold">
                      NO TRANSACTIONS RECORDED YET.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                      {tickets.slice(0, 5).map((t) => (
                        <div key={t.ticketId} className="flex flex-col sm:flex-row sm:items-center justify-between border-2 border-black p-3 bg-[#FFFDF0] gap-2 font-mono text-xs">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-black">{t.userName}</span>
                              <span className="text-[10px] text-neutral-500 font-bold">({t.userEmail})</span>
                            </div>
                            <p className="text-[11px] text-neutral-700 font-bold">
                              Reserved <span className="bg-[#FFE600] px-1 font-black">{t.seats.join(', ')}</span> for <span className="font-black text-black">{t.movieTitle}</span> at {t.slot}
                            </p>
                          </div>
                          <div className="sm:text-right shrink-0">
                            <span className="font-black text-black">NRs. {t.totalPrice}</span>
                            <span className="block text-[9px] text-neutral-500 font-bold">{t.ticketId}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB 2: MANAGE MOVIES */}
            {activeTab === 'MOVIES' && (
              <motion.div
                key="movies-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-5 gap-6"
              >
                {/* Form Insert */}
                <div className="lg:col-span-2 brutalist-card p-6 space-y-4 bg-white">
                  <div className="border-b-2 border-black pb-2">
                    <h4 className="text-sm font-black uppercase text-black font-display">
                      INSERT NEW SCREENING
                    </h4>
                    <p className="text-[10px] text-neutral-600 font-mono font-bold">
                      Add a title to the active catalog
                    </p>
                  </div>

                  <form onSubmit={handleAddMovie} className="space-y-3 font-mono text-xs font-bold text-black">
                    {addSuccess && (
                      <div className="border-2 border-black bg-[#00E676] text-black p-2.5 font-black flex items-center gap-2">
                        <Check className="h-4 w-4" />
                        <span>Movie successfully cataloged!</span>
                      </div>
                    )}
                    {addError && (
                      <div className="border-2 border-black bg-[#FF0000] text-white p-2.5 font-black flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{addError}</span>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-black block">
                        MOVIE TITLE *
                      </label>
                      <input
                        type="text"
                        required
                        value={newMovieTitle}
                        onChange={(e) => setNewMovieTitle(e.target.value)}
                        placeholder="e.g. Spider-Man: Beyond the Spider-Verse"
                        className="w-full brutalist-input"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black block">
                          GENRE *
                        </label>
                        <input
                          type="text"
                          required
                          value={newMovieGenre}
                          onChange={(e) => setNewMovieGenre(e.target.value)}
                          placeholder="Action • Sci-Fi"
                          className="w-full brutalist-input"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black block">
                          RATING *
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={newMovieRating}
                          onChange={(e) => setNewMovieRating(e.target.value)}
                          placeholder="8.9"
                          className="w-full brutalist-input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black block">
                          RUNTIME (MINS) *
                        </label>
                        <input
                          type="number"
                          required
                          value={newMovieDuration}
                          onChange={(e) => setNewMovieDuration(e.target.value)}
                          placeholder="140"
                          className="w-full brutalist-input"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black block">
                          LANGUAGE & FORMAT
                        </label>
                        <input
                          type="text"
                          value={newMovieLanguage}
                          onChange={(e) => setNewMovieLanguage(e.target.value)}
                          placeholder="English (IMAX 3D)"
                          className="w-full brutalist-input"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-black block">
                        POSTER IMAGE URL *
                      </label>
                      <input
                        type="url"
                        required
                        value={newMovieImage}
                        onChange={(e) => setNewMovieImage(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full brutalist-input"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-black block">
                        DESCRIPTION *
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={newMovieDescription}
                        onChange={(e) => setNewMovieDescription(e.target.value)}
                        placeholder="Brief summary of the movie..."
                        className="w-full brutalist-input resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full brutalist-btn brutalist-btn-yellow py-3 px-4 text-xs font-black shadow-[4px_4px_0_var(--shadow-color)] gap-2 mt-2"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Plus className="h-4 w-4 stroke-[3px]" />
                      )}
                      <span>INSERT SCREENING</span>
                    </button>
                  </form>
                </div>

                {/* Movie Catalog Index */}
                <div className="lg:col-span-3 brutalist-card p-6 space-y-4 bg-white flex flex-col h-full">
                  <div className="border-b-2 border-black pb-2 flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-black uppercase text-black font-display">
                        MOVIE CATALOG INDEX ({movies.length})
                      </h4>
                      <p className="text-[10px] text-neutral-600 font-mono font-bold">
                        Active titles screening in multiplexes
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetMovies}
                      className="bg-[#FFE600] text-black border-2 border-black px-2.5 py-1 text-[10px] font-mono font-black uppercase shadow-[2px_2px_0_var(--shadow-color)] hover:bg-black hover:text-[#FFE600] transition-colors cursor-pointer"
                      title="Reset catalog to the 9 official titles"
                    >
                      Reset 9 Titles
                    </button>
                  </div>

                  {loadingMovies ? (
                    <div className="flex justify-center items-center py-20">
                      <Loader2 className="h-6 w-6 text-black animate-spin" />
                    </div>
                  ) : (
                    <div className="space-y-3 overflow-y-auto max-h-[480px] flex-grow pr-1">
                      {movies.map((m) => (
                        <div
                          key={m.id}
                          className="border-2 border-black p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFDF0] shadow-[3px_3px_0_var(--shadow-color)]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={m.image}
                              alt={m.title}
                              referrerPolicy="no-referrer"
                              className="h-14 w-10 object-cover border border-black shrink-0 bg-black"
                              onError={(e) => {
                                e.currentTarget.src = 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=150';
                              }}
                            />
                            <div className="min-w-0 font-mono">
                              <h5 className="text-xs font-black uppercase text-black truncate leading-tight">
                                {m.title}
                              </h5>
                              <p className="text-[10px] text-neutral-700 font-bold">
                                {m.genre} • {m.duration} MINS
                              </p>
                              <p className="text-[9px] text-neutral-500 font-bold">
                                {m.language} • {m.rating} ★
                              </p>
                            </div>
                          </div>

                          {/* Delete Controls */}
                          {confirmDeleteId === m.id ? (
                            <div className="flex items-center gap-2 bg-[#FF0000] p-1.5 border border-black shrink-0">
                              <span className="text-[10px] font-black text-white font-mono">DELETE?</span>
                              <button
                                type="button"
                                disabled={deletingMovieId === m.id}
                                onClick={() => handleDeleteMovie(m.id)}
                                className="bg-black text-white px-2 py-0.5 text-[10px] font-black uppercase border border-white cursor-pointer"
                              >
                                {deletingMovieId === m.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <span>YES</span>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="bg-white text-black px-2 py-0.5 text-[10px] font-black uppercase border border-black cursor-pointer"
                              >
                                NO
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={deletingMovieId === m.id}
                              onClick={() => setConfirmDeleteId(m.id)}
                              className="bg-[#FF0000] text-white p-2 border-2 border-black hover:bg-black transition-colors cursor-pointer shrink-0 shadow-[2px_2px_0_var(--shadow-color)]"
                              title="Delete Movie"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB 2b: BOOKED SEATS */}
            {activeTab === 'SEATS' && (
              <motion.div
                key="seats-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <BookedSeats movies={movies} />
              </motion.div>
            )}

            {/* TAB 3: TRANSACTION LEDGER */}
            {activeTab === 'TRANSACTIONS' && (
              <motion.div
                key="transactions-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {/* Search / Filter */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 brutalist-card p-4 bg-white">
                  <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-black" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="SEARCH LEDGER (ID, MOVIE, EMAIL)..."
                      className="w-full brutalist-input pl-9 text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-2 font-mono text-xs font-black uppercase">
                    <span>FILTER:</span>
                    <select
                      value={filterPaymentMethod}
                      onChange={(e) => setFilterPaymentMethod(e.target.value)}
                      className="brutalist-input py-1.5 px-3 text-xs"
                    >
                      <option value="ALL">ALL CHANNELS</option>
                      <option value="ESEWA">ESEWA</option>
                      <option value="KHALTI">KHALTI</option>
                      <option value="IMEPAY">IME PAY</option>
                      <option value="CARD">CARD PAY</option>
                    </select>
                  </div>
                </div>

                {/* Ledger entries */}
                {loadingTickets ? (
                  <div className="flex justify-center py-20">
                    <Loader2 className="h-6 w-6 text-black animate-spin" />
                  </div>
                ) : filteredTickets.length === 0 ? (
                  <div className="brutalist-card p-12 text-center font-mono font-bold text-neutral-500 bg-white">
                    NO TRANSACTIONS MATCHING SEARCH QUERY.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                    {filteredTickets.map((t) => (
                      <div
                        key={t.ticketId}
                        className="brutalist-card p-4 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs"
                      >
                        <div className="space-y-2 flex-grow">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="bg-black text-[#FFE600] px-2 py-0.5 font-black text-xs border border-black">
                              {t.ticketId}
                            </span>
                            <span className="font-black text-sm uppercase text-black">
                              {t.movieTitle}
                            </span>
                            <span className="text-[10px] text-neutral-500">
                              {new Date(t.createdAt).toLocaleString()}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-neutral-800 font-bold text-[11px]">
                            <div>HALL: {t.hall.split(',')[0]}</div>
                            <div>TIME: {t.slot}</div>
                            <div className="truncate">PATRON: {t.userName}</div>
                            <div>SEATS: <span className="bg-[#FFE600] px-1 font-black">{t.seats.join(', ')}</span></div>
                          </div>
                        </div>

                        <div className="border-t-2 md:border-t-0 md:border-l-2 border-black pt-2 md:pt-0 md:pl-4 flex md:flex-col items-baseline md:items-end justify-between shrink-0">
                          <span className="font-black text-sm text-black">NRs. {t.totalPrice}</span>
                          <span className="bg-black text-white px-2 py-0.5 text-[9px] font-black uppercase mt-1">
                            {t.paymentMethod.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-3 border-t-4 border-black text-[10px] text-black text-center font-mono font-black uppercase bg-white shrink-0">
          CINEPREMIUM NEPAL • SECURE ADMINISTRATIVE CONSOLE
        </div>
      </motion.div>
    </div>
  );
}
