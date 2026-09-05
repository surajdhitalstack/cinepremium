import { Movie, UpcomingMovie, ImmersiveEvent } from './types';

export const CINEMA_LOCATIONS = [
  'QFX Chhaya Center, Thamel',
  'QFX Labim Mall, Lalitpur',
  'QFX Civil Mall, Kathmandu',
  'One Cinemas, Eyeplex Mall, Baneshwor',
  'One Cinemas, Kalimati Trade Center',
  'iNi Cinemas, Bishwojyoti Mall, Jamal',
  'FCUBE Cinemas, Chabahil',
  'BSR Movies, Gongabu BG Mall',
  'QFX Jalma, Narayangarh',
  'QFX Cinema, Cinema Chowk, Pokhara',
];

export const SEAT_PRICES: Record<string, number> = {
  STANDARD: 450,
  LUXURY: 700,
  ROYAL: 1000,
  Economy: 450,
  Luxury: 700,
  Premium: 1000,
};

export const MOVIES: Movie[] = [
  {
    id: 'm1',
    title: 'The Odyssey',
    genre: 'Epic Action • Fantasy • Mythology',
    rating: 9.4,
    duration: 165,
    language: 'English (IMAX Laser 70mm / Dolby Atmos)',
    image: 'https://image.tmdb.org/t/p/w780/5rhTDKUhPYvpdQIijFIs5VoWsON.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/RMXG8myu1aGlNUsRjtxzmpdMK0.jpg',
    description: 'Directed by Christopher Nolan starring Matt Damon, Anne Hathaway, and Tom Holland, adapting Homer\'s ancient Greek epic as Odysseus embarks on a perilous voyage across mythical realms.',
    gradient: 'from-blue-600/30 to-slate-950/90',
    trailer: 'Mzw2ttJD2qQ',
  },
  {
    id: 'm2',
    title: 'MASTERNI',
    genre: 'Crime Thriller • Murder Mystery • Social Drama',
    rating: 9.0,
    duration: 135,
    language: 'Nepali (2D)',
    image: 'https://english.artistkhabar.com/wp-content/uploads/2026/07/10X20.jpg-1.jpeg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/1bz0qmZWi1qx48OV9Cvv6wku8mi.jpg',
    description: 'A high-tension investigative crime mystery produced by Ayanka Films starring Priyanka Karki, Aaryan Sigdel, and Saroj Khanal uncovering deep institutional secrets in Nepal.',
    gradient: 'from-purple-600/30 to-slate-950/90',
    trailer: 'N73HSeCWNEY',
  },
  {
    id: 'm3',
    title: 'Gauthali',
    genre: 'Social Drama • Family • Resilience',
    rating: 9.2,
    duration: 120,
    language: 'Nepali (2D)',
    image: 'https://npcdn.ratopati.com/media/news/gauthali_5z86f1L2Sw.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/7OPeyux2cEmY9fyxwSliGgavzvC.jpg',
    description: 'Directed by Kapil Rijal and written by Dr. Bhola Rijal, starring Arun Chhetri, Simran Khadka, and Madan Krishna Shrestha, capturing a young woman\'s heroic struggle for education and dignity.',
    gradient: 'from-amber-600/30 to-slate-950/90',
    trailer: 'M_m79wmYX6w',
  },
  {
    id: 'm4',
    title: 'Spider-Man: Brand New Day',
    genre: 'Superhero Action • Sci-Fi • Adventure',
    rating: 9.1,
    duration: 138,
    language: 'English (IMAX 3D / Dolby Atmos)',
    image: 'https://image.tmdb.org/t/p/w780/bjiS5ipwxb9JFy3XRRN4OAilSeX.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/7iwUUcKURMT7aKfCwMy6YnGtchD.jpg',
    description: 'Peter Parker navigates a turbulent fresh chapter defending New York City, confronting sinister underground forces in an action-packed spectacle.',
    gradient: 'from-red-600/30 to-slate-950/90',
    trailer: 'fbeZ0zKnL5A',
  },
  {
    id: 'm5',
    title: 'The End of Oak Street',
    genre: 'Sci-Fi • Prehistoric Survival • Thriller',
    rating: 8.9,
    duration: 125,
    language: 'English (2D / Dolby Atmos)',
    image: 'https://image.tmdb.org/t/p/w780/fYXqpgPmHMphSF2W30GbTeJVIa5.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/b9q9VmbXDvJmTziRqkwdEmFdwhr.jpg',
    description: 'Directed by David Robert Mitchell starring Anne Hathaway and Ewan McGregor, where an entire 1982 suburban neighborhood is mysteriously transported back into the prehistoric age of dinosaurs.',
    gradient: 'from-emerald-600/30 to-slate-950/90',
    trailer: '3oB9AxspVow',
  },
  {
    id: 'm6',
    title: 'Lajjawati',
    genre: 'Social Drama • Romance • Community Struggle',
    rating: 8.8,
    duration: 132,
    language: 'Nepali (2D)',
    image: 'https://english.artistkhabar.com/wp-content/uploads/2026/06/lajjawoti-poster-1-scaled.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/7KjX6OfWa4URjmEEmxXZjRJdKQi.jpg',
    description: 'Written and directed by Raj Bahadur Sane starring Mukun Bhusal and Januka Bishowkarma, telling the heart-rending love story and community struggles of a young woman returning to Nepal.',
    gradient: 'from-pink-600/30 to-slate-950/90',
    trailer: 'L5sMo9EygmI',
  },
  {
    id: 'm7',
    title: 'Batwara 1947',
    genre: 'Period Epic • Historical Drama • Action',
    rating: 9.0,
    duration: 156,
    language: 'Hindi (2D / Dolby Atmos)',
    image: 'https://image.tmdb.org/t/p/w780/n66Q78zJcx5lL5HGRZPUpHxcsG6.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/dYK1TgeitMmRU8Bki3Z75QHS195.jpg',
    description: 'Directed by Rajkumar Santoshi and produced by Aamir Khan starring Sunny Deol, Preity Zinta, and Shabana Azmi, set against the historic partition with music composed by A.R. Rahman.',
    gradient: 'from-yellow-700/30 to-slate-950/90',
    trailer: 'oRsAMzfvVGk',
  },
  {
    id: 'm8',
    title: 'Insidious: Out of the Further',
    genre: 'Horror • Supernatural Thriller • Mystery',
    rating: 8.7,
    duration: 115,
    language: 'Foreign (IMAX 3D / Dolby Atmos)',
    image: 'https://image.tmdb.org/t/p/w780/4tTrW9dXCByS5wt2pXVWb58zNjz.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/hD8y787ciNWQ2bn396YrSsOIzdN.jpg',
    description: 'Paranormal investigators and tormented families venture deeper into the terrifying red-door astral realm to confront ancient malevolent spirits lurking beyond The Further.',
    gradient: 'from-red-900/40 to-slate-950/90',
    trailer: 'jxU8FU3o75A',
  },
  {
    id: 'm9',
    title: 'Awarapan 2',
    genre: 'Action Thriller • Crime • Romance',
    rating: 8.9,
    duration: 140,
    language: 'Hindi (2D / Dolby Atmos)',
    image: 'https://image.tmdb.org/t/p/w780/lD3J6zTbWkVtPYuSUuuBwpuKMCO.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/pB07wBXAUm9J3l8hjzJ9oj4S084.jpg',
    description: 'Emraan Hashmi returns as Shivam Pandit in this intense emotional action thriller directed by Nitin Kakkar, battling ruthless crime syndicates on an uncompromising crusade for redemption.',
    gradient: 'from-orange-600/30 to-slate-950/90',
    trailer: '1ya87ENCRj0',
  },
];

export const UPCOMING_MOVIES: UpcomingMovie[] = [
  {
    id: 'u1',
    title: 'Halee',
    genre: 'Social Drama • True Events',
    language: 'Nepali (2D)',
    description: 'Directed by Om Prateek based on true events, starring Priyanka Karki, Pooja Sharma, Kiran K.C., and Dilip Rayamajhi exploring social injustice and resilience in rural Nepal.',
    releaseDate: 'August 7, 2026',
    gradient: 'from-emerald-500/20 to-zinc-900/90',
    image: 'https://tfnnew.in-maa-1.linodeobjects.com/uploads/medias/halee_2.webp',
    trailer: '0uKiMD6--CE',
  },
  {
    id: 'u2',
    title: 'Kamala Miss',
    genre: 'Social Drama • Psychological',
    language: 'Nepali (2D)',
    description: 'Directed by veteran filmmaker Nir Shah, exploring psychological conflicts, memory, and a professor\'s poignant quest across Kathmandu to find his former teacher.',
    releaseDate: 'August 7, 2026',
    gradient: 'from-cyan-500/20 to-zinc-900/90',
    image: 'https://tfnnew.in-maa-1.linodeobjects.com/uploads/editor/kamala-miss.webp',
    trailer: 'ffMflrB2mKA',
  },
  {
    id: 'u3',
    title: 'Lajjawoti',
    genre: 'Social Drama • Love Story',
    language: 'Nepali (2D)',
    description: 'Written and directed by Raj Bahadur Sane starring Mukun Bhusal and Januka Bishowkarma, telling the heart-rending love story and community struggles of a young woman returning to Nepal.',
    releaseDate: 'August 14, 2026',
    gradient: 'from-pink-500/20 to-zinc-900/90',
    image: 'https://english.artistkhabar.com/wp-content/uploads/2026/06/lajjawoti-poster-1-scaled.jpg',
    trailer: 'L5sMo9EygmI',
  },
  {
    id: 'u4',
    title: 'Insidious: Out of the Further',
    genre: 'Horror • Supernatural Thriller',
    language: 'Foreign (IMAX 3D / Dolby Atmos)',
    description: 'The horror enters terrifying uncharted territory as paranormal investigators and tormented families plunge deeper into the dark astral realm of The Further.',
    releaseDate: 'August 21, 2026',
    gradient: 'from-red-600/20 to-zinc-900/90',
    image: 'https://image.tmdb.org/t/p/w780/4tTrW9dXCByS5wt2pXVWb58zNjz.jpg',
    trailer: 'jxU8FU3o75A',
  },
  {
    id: 'u5',
    title: 'MASTERNI',
    genre: 'Crime Thriller • Murder Mystery',
    language: 'Nepali (2D)',
    description: 'A high-tension investigative crime mystery produced by Ayanka Films starring Priyanka Karki, Aaryan Sigdel, and Saroj Khanal uncovering deep secrets in an educational institution.',
    releaseDate: 'August 21, 2026',
    gradient: 'from-purple-500/20 to-zinc-900/90',
    image: 'https://english.artistkhabar.com/wp-content/uploads/2026/07/10X20.jpg-1.jpeg',
    trailer: 'N73HSeCWNEY',
  },
  {
    id: 'u6',
    title: 'Toxic: A Fairy Tale for Grown-Ups',
    genre: 'Action • Crime Saga',
    language: 'Foreign / Multilingual (IMAX Laser)',
    description: 'Rocking Star Yash stars in Geetu Mohandas\'s gritty, stylish period action spectacle delving into the ruthless underworld of the 1950s-70s drug mafia.',
    releaseDate: 'August 26, 2026',
    gradient: 'from-amber-500/20 to-zinc-900/90',
    image: 'https://image.tmdb.org/t/p/w780/oiIPU4lvnI0Ag2K9cyAi44eCaoE.jpg',
    trailer: 'G5hWlD5zfhw',
  },
  {
    id: 'u7',
    title: 'Eetha',
    genre: 'Drama • Biographical Musical',
    language: 'Nepali & Hindi (2D)',
    description: 'Directed by Laxman Utekar starring Shraddha Kapoor and Randeep Hooda, portraying the extraordinary life journey, struggles, and folk artistry of legendary performer Vithabai.',
    releaseDate: 'August 28, 2026',
    gradient: 'from-rose-500/20 to-zinc-900/90',
    image: 'https://www.bollywoodhungama.com/wp-content/uploads/2026/02/Eetha.jpg',
    trailer: 'O6Ivz1dgzEg',
  },
  {
    id: 'u8',
    title: 'Jadau',
    genre: 'Love Story • Social Drama',
    language: 'Nepali (2D)',
    description: 'Directed by Kaji Limbu starring Mukun Bhusal and Niti Shah, addressing inter-caste love and real-life social hurdles in western Nepal with poignant music and drama.',
    releaseDate: 'August 28, 2026',
    gradient: 'from-yellow-500/20 to-zinc-900/90',
    image: 'https://tfnnew.in-maa-1.linodeobjects.com/uploads/medias/jadau_2.webp',
    trailer: 'ujw7zIDnXI4',
  },
  {
    id: 'u9',
    title: 'Parvati',
    genre: 'Drama • Family',
    language: 'Nepali (2D)',
    description: 'Directed by and starring Neeta Dhungana alongside Deepa Shree Niraula and Ashok Darji, chronicling the emotional lifelong journey and village relationships of an autistic girl.',
    releaseDate: 'August 28, 2026',
    gradient: 'from-indigo-500/20 to-zinc-900/90',
    image: 'https://tfnnew.in-maa-1.linodeobjects.com/uploads/medias/parbati_2.webp',
    trailer: '-KuB-4TqujU',
  },
];

export const SPECIAL_EXPERIENCES = [
  {
    id: 'exp1',
    title: 'Private Royal Suite Charter',
    badge: 'EXCLUSIVE VIP',
    price: 'NRs. 25,000 / Screen',
    description: 'Charter the entire 4K Laser auditorium with dedicated sommelier, plush velvet recliners, and unlimited gourmet hot bar service.',
    features: ['Exclusive 30-seat private hall', 'Dedicated in-seat server', 'Customized film selection', 'Gourmet appetizer platter'],
    image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=600',
  },
  {
    id: 'exp2',
    title: 'Kathmandu Indie Film Festival Pass',
    badge: 'ALL-ACCESS PASS',
    price: 'NRs. 4,500 / 3-Days',
    description: 'Access all screenings across QFX Chhaya Center & Labim Mall with director Q&A sessions, panel discussions, and premiere gala entry.',
    features: ['Access to 18 indie film premieres', 'Director meet-and-greet', 'Official festival merchandise', 'Complimentary beverages'],
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600',
  },
  {
    id: 'exp3',
    title: 'Student & Youth Cinema Membership',
    badge: '30% DISCOUNT',
    price: 'NRs. 1,200 / Year',
    description: 'Special club card offering 30% discount on all morning and afternoon showtimes Monday through Thursday at all CinePremium locations.',
    features: ['30% ticket discount on weekdays', 'Free popcorn upgrade on every visit', 'Early access to blockbuster bookings', 'Student ID required'],
    image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600',
  },
];

export const IMMERSIVE_EVENTS: ImmersiveEvent[] = [
  {
    id: 'e1',
    title: 'Nepal Indie Film Festival 2026',
    label: 'FESTIVAL TICKET',
    description: 'Showcasing ground-breaking narrative shorts and cinematic innovations from native creators across the country.',
    venue: 'QFX Chhaya Center',
    image: 'https://picsum.photos/seed/indiefilm/600/400',
  },
  {
    id: 'e2',
    title: 'Retro Hollywood IMAX Night',
    label: 'FAN EVENT',
    description: 'Exclusive 4K remaster screening of Interstellar with live orchestral introduction and custom high-fidelity audio system.',
    venue: 'One Cinemas, Eyeplex Mall',
    image: 'https://picsum.photos/seed/retroimax/600/400',
  },
  {
    id: 'e3',
    title: 'Anime Cosplay Screening Block',
    label: 'COMMUNITY NIGHT',
    description: 'Dress as your favorite character and enjoy custom merchandise stalls, visual arts showcase, and dual sensory audio.',
    venue: 'QFX Labim Mall',
    image: 'https://picsum.photos/seed/cosplay/600/400',
  },
];

export const TIME_SLOTS = [
  '10:00 AM',
  '01:30 PM',
  '04:45 PM',
  '08:00 PM',
  '11:15 PM',
];

export const PRE_OCCUPIED_SEATS = ['A3', 'A4', 'B1', 'C7', 'C8', 'D5', 'E11'];

export interface SeatingLayout {
  rows: string[];
  columns: number[];
  gaps: number[];
}

export function getHallSeatingLayout(hallName: string): SeatingLayout {
  if (hallName.includes('Labim Mall')) {
    return {
      rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
      columns: Array.from({ length: 10 }, (_, i) => i + 1),
      gaps: [3, 8],
    };
  } else if (hallName.includes('Civil Mall')) {
    return {
      rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      columns: Array.from({ length: 14 }, (_, i) => i + 1),
      gaps: [4, 11],
    };
  } else if (hallName.includes('Eyeplex')) {
    return {
      rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
      columns: Array.from({ length: 12 }, (_, i) => i + 1),
      gaps: [6],
    };
  } else if (hallName.includes('Kalimati')) {
    return {
      rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      columns: Array.from({ length: 10 }, (_, i) => i + 1),
      gaps: [5],
    };
  } else if (hallName.includes('Jamal')) {
    return {
      rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
      columns: Array.from({ length: 12 }, (_, i) => i + 1),
      gaps: [4, 9],
    };
  } else if (hallName.includes('Chabahil')) {
    return {
      rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      columns: Array.from({ length: 12 }, (_, i) => i + 1),
      gaps: [3, 10],
    };
  } else if (hallName.includes('Gongabu')) {
    return {
      rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
      columns: Array.from({ length: 14 }, (_, i) => i + 1),
      gaps: [4, 11],
    };
  } else if (hallName.includes('Jalma')) {
    return {
      rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      columns: Array.from({ length: 12 }, (_, i) => i + 1),
      gaps: [5],
    };
  } else if (hallName.includes('Pokhara')) {
    return {
      rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      columns: Array.from({ length: 11 }, (_, i) => i + 1),
      gaps: [3, 9],
    };
  } else {
    return {
      rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      columns: Array.from({ length: 12 }, (_, i) => i + 1),
      gaps: [4, 9],
    };
  }
}

export interface SeatCategoryInfo {
  category: 'STANDARD' | 'LUXURY' | 'ROYAL';
  price: number;
  label: string;
}

export function getSeatCategoryAndPrice(row: string, totalRows: string[]): SeatCategoryInfo {
  const index = totalRows.indexOf(row);
  const numRows = totalRows.length;
  const standardCount = Math.floor(numRows * 0.4) || 2;
  const luxuryCount = Math.floor(numRows * 0.4) || 2;

  if (index < standardCount) {
    return {
      category: 'STANDARD',
      price: SEAT_PRICES.STANDARD,
      label: 'Standard (Front)',
    };
  } else if (index < standardCount + luxuryCount) {
    return {
      category: 'LUXURY',
      price: SEAT_PRICES.LUXURY,
      label: 'Luxury (Middle)',
    };
  } else {
    return {
      category: 'ROYAL',
      price: SEAT_PRICES.ROYAL,
      label: 'Royal Recliner (Back)',
    };
  }
}
