export type SeatType = 'STANDARD' | 'LUXURY' | 'ROYAL';

export interface Seat {
  id: string; // e.g. "A3"
  row: string; // "A"
  number: number; // 3
  type: SeatType;
  price: number;
  isOccupied: boolean;
}

export interface Movie {
  id: string;
  title: string;
  genre: string;
  rating: number;
  duration: number;
  language: string;
  image: string;
  backdrop: string;
  description: string;
  gradient: string;
  trailer: string;
}

export interface UpcomingMovie {
  id: string;
  title: string;
  genre: string;
  releaseDate: string;
  language?: string;
  description?: string;
  gradient: string;
  image: string;
  trailer: string;
}

export interface ImmersiveEvent {
  id: string;
  title: string;
  label: string;
  description: string;
  venue: string;
  image: string;
}

export interface PaymentDetails {
  method: 'esewa' | 'khalti' | 'imepay' | 'card';
  accountNumber?: string;
  pin?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  name?: string;
  email: string;
}

export interface BookingState {
  currentMovieId: string;
  selectedHall: string;
  selectedTimeSlot: string | null;
  selectedSeats: string[];
  selectedPaymentMethod: 'esewa' | 'khalti' | 'imepay' | 'card';
  generatedTicketId: string;
  isPaused: boolean;
}
