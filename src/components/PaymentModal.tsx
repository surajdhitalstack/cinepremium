import React, { useState } from 'react';
import { Movie, PaymentDetails } from '../types';
import { 
  X, Check, Lock, Smartphone, CreditCard, ShieldCheck, 
  AlertCircle, QrCode, ArrowRight, Loader2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  movie?: Movie;
  movieTitle?: string;
  selectedHall?: string;
  hallLocation?: string;
  selectedSlot?: string;
  selectedSeats: string[];
  totalPrice?: number;
  totalAmount?: number;
  onPaymentSuccess?: (method: string, ticketId: string) => void;
  onSuccess?: (method: any, ticketId?: string) => void;
  userEmail?: string;
  userName?: string;
}

export default function PaymentModal({
  isOpen,
  onClose,
  movie,
  movieTitle,
  selectedHall,
  hallLocation,
  selectedSlot = '04:45 PM',
  selectedSeats,
  totalPrice,
  totalAmount,
  onPaymentSuccess,
  onSuccess,
  userEmail = '',
  userName = '',
}: PaymentModalProps) {
  const finalTitle = movie?.title || movieTitle || 'Selected Feature';
  const finalHall = selectedHall || hallLocation || 'QFX Labim Mall, Lalitpur';
  const finalAmount = totalPrice !== undefined ? totalPrice : totalAmount !== undefined ? totalAmount : 0;

  const [paymentMethod, setPaymentMethod] = useState<'esewa' | 'khalti' | 'imepay' | 'card'>('esewa');
  const [phone, setPhone] = useState('');
  const [mpin, setMpin] = useState('');
  const [emailInput, setEmailInput] = useState(userEmail || '');
  const [nameInput, setNameInput] = useState(userName || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (paymentMethod === 'card') {
      if (cardNumber.replace(/\s/g, '').length < 16) {
        setError('Please enter a valid 16-digit card number.');
        return;
      }
      if (!cardExpiry.includes('/')) {
        setError('Please enter expiry format MM/YY.');
        return;
      }
      if (cardCvv.length < 3) {
        setError('Please enter valid CVV.');
        return;
      }
    } else {
      if (phone.length < 10) {
        setError('Please enter a valid 10-digit mobile number in Nepal (+977).');
        return;
      }
      if (mpin.length < 4) {
        setError('Please enter your 4-digit transaction MPIN.');
        return;
      }
    }

    setProcessing(true);

    const generatedTicketId = `CPN-${Math.floor(100000 + Math.random() * 900000)}`;

    // Call real backend endpoint to persist booking to Firestore/Ledger
    fetch('/api/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ticketId: generatedTicketId,
        movieId: movie?.id || 'movie-custom',
        movieTitle: finalTitle,
        hall: finalHall,
        slot: selectedSlot,
        seats: selectedSeats,
        totalPrice: finalAmount,
        paymentMethod: paymentMethod,
        userEmail: emailInput || 'guest@cinepremium.com.np',
        userName: nameInput || 'Movie Guest',
      }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Booking API returned non-OK status');
        }
        return res.json();
      })
      .then(() => {
        setProcessing(false);
        if (onPaymentSuccess) {
          onPaymentSuccess(paymentMethod, generatedTicketId);
        } else if (onSuccess) {
          onSuccess(paymentMethod, generatedTicketId);
        }
      })
      .catch((err) => {
        console.error('Booking API call error:', err);
        setProcessing(false);
        setError('Payment gateway error. Please try again.');
      });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 p-4 flex items-center justify-center min-h-screen">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="brutalist-card-lg w-full max-w-xl overflow-hidden relative"
        id="payment-settlement-modal"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b-4 border-black bg-[#FFE600] shrink-0">
          <div className="flex items-center gap-2">
            <div className="bg-black text-[#FFE600] p-1.5 border-2 border-black">
              <Lock className="h-4 w-4 stroke-[2.5px]" />
            </div>
            <div>
              <h3 className="text-base font-black uppercase text-black font-display tracking-tight leading-none">
                SETTLEMENT GATEWAY
              </h3>
              <span className="text-[9px] font-mono font-bold text-neutral-800 uppercase">
                256-BIT ENCRYPTED HIGH-SPEED CHECKOUT
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="bg-black text-white hover:bg-[#FF0000] p-1.5 border-2 border-black cursor-pointer transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal content body */}
        <div className="p-6 sm:p-8 space-y-6 bg-white">
          
          {/* Order Summary Strip */}
          <div className="border-3 border-black bg-[#FFFDF0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[4px_4px_0_var(--shadow-color)]">
            <div className="space-y-0.5">
              <div className="font-mono text-[9px] font-black text-neutral-500 uppercase">
                RESERVATION TARGET
              </div>
              <h4 className="text-sm font-black uppercase text-black font-display line-clamp-1">
                {finalTitle}
              </h4>
              <p className="text-[11px] font-mono font-bold text-neutral-700">
                Seats: <span className="bg-[#FFE600] px-1 border border-black font-black">{selectedSeats.join(', ')}</span> • {selectedSlot}
              </p>
            </div>

            <div className="sm:text-right font-mono border-t-2 sm:border-t-0 sm:border-l-2 border-black pt-2 sm:pt-0 sm:pl-4">
              <span className="text-[9px] font-black uppercase text-neutral-500 block">DUE AMOUNT</span>
              <span className="text-xl font-black text-black">NRs. {finalAmount}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <label className="text-[10px] font-mono font-black uppercase text-black block">
              SELECT PAYMENT PROVIDER:
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              
              {/* eSewa */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('esewa');
                  setError('');
                }}
                className={`border-3 border-black p-2.5 flex flex-col items-center justify-center gap-1 font-mono text-xs font-black transition-all cursor-pointer ${
                  paymentMethod === 'esewa'
                    ? 'bg-[#60BB46] text-white shadow-[4px_4px_0_var(--shadow-color)] -translate-y-0.5'
                    : 'bg-white text-black hover:bg-neutral-100'
                }`}
              >
                <Smartphone className="h-4 w-4" />
                <span className="text-[11px]">eSewa</span>
              </button>

              {/* Khalti */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('khalti');
                  setError('');
                }}
                className={`border-3 border-black p-2.5 flex flex-col items-center justify-center gap-1 font-mono text-xs font-black transition-all cursor-pointer ${
                  paymentMethod === 'khalti'
                    ? 'bg-[#5D2E8E] text-white shadow-[4px_4px_0_var(--shadow-color)] -translate-y-0.5'
                    : 'bg-white text-black hover:bg-neutral-100'
                }`}
              >
                <Smartphone className="h-4 w-4" />
                <span className="text-[11px]">Khalti</span>
              </button>

              {/* IME Pay */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('imepay');
                  setError('');
                }}
                className={`border-3 border-black p-2.5 flex flex-col items-center justify-center gap-1 font-mono text-xs font-black transition-all cursor-pointer ${
                  paymentMethod === 'imepay'
                    ? 'bg-[#ED1C24] text-white shadow-[4px_4px_0_var(--shadow-color)] -translate-y-0.5'
                    : 'bg-white text-black hover:bg-neutral-100'
                }`}
              >
                <Smartphone className="h-4 w-4" />
                <span className="text-[11px]">IME Pay</span>
              </button>

              {/* Card / SCT */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('card');
                  setError('');
                }}
                className={`border-3 border-black p-2.5 flex flex-col items-center justify-center gap-1 font-mono text-xs font-black transition-all cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'bg-black text-[#FFE600] shadow-[4px_4px_0_#FFE600] -translate-y-0.5'
                    : 'bg-white text-black hover:bg-neutral-100'
                }`}
              >
                <CreditCard className="h-4 w-4" />
                <span className="text-[11px]">Card/SCT</span>
              </button>

            </div>
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs font-bold text-black" id="gateway-payment-form">
            {error && (
              <div className="border-3 border-black bg-[#FF0000] text-white p-3 font-mono text-xs font-black flex items-center gap-2 shadow-[4px_4px_0_var(--shadow-color)]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Customer credentials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-black block">
                  FULL NAME *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Samir Shrestha"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full brutalist-input"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-black block">
                  CONTACT EMAIL *
                </label>
                <input
                  type="email"
                  required
                  placeholder="samir@example.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full brutalist-input"
                />
              </div>
            </div>

            {paymentMethod === 'card' ? (
              <div className="space-y-3 border-2 border-black p-3.5 bg-[#FFFDF0]">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-black block">
                    CARD NUMBER (VISA / MASTERCARD / SCT)
                  </label>
                  <input
                    type="text"
                    maxLength={19}
                    placeholder="4123 4567 8901 2345"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full brutalist-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-black block">
                      EXPIRY (MM/YY)
                    </label>
                    <input
                      type="text"
                      maxLength={5}
                      placeholder="12/28"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full brutalist-input"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-black block">
                      CVV / SECURITY PIN
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      placeholder="•••"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full brutalist-input"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 border-2 border-black p-3.5 bg-[#FFFDF0]">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-black block">
                    {paymentMethod.toUpperCase()} REGISTERED MOBILE (+977) *
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="98XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full brutalist-input"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-black block">
                    4-DIGIT TRANSACTION MPIN *
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    placeholder="••••"
                    value={mpin}
                    onChange={(e) => setMpin(e.target.value)}
                    className="w-full brutalist-input"
                  />
                </div>
              </div>
            )}

            {/* Submit button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={processing}
                className="w-full brutalist-btn brutalist-btn-yellow py-4 px-4 text-xs font-black shadow-[6px_6px_0_var(--shadow-color)] gap-2"
                id="authorise-payment-submit-btn"
              >
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>AUTHORIZING SETTLEMENT WITH GATEWAY...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 stroke-[3px]" />
                    <span>PAY NRs. {finalAmount} VIA {paymentMethod.toUpperCase()}</span>
                    <ArrowRight className="h-4 w-4 stroke-[3px]" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Security footnote */}
          <div className="flex items-center justify-center gap-1.5 text-neutral-600 font-mono text-[9px] font-black uppercase border-t-2 border-black pt-3">
            <ShieldCheck className="h-4 w-4 text-[#00E676]" />
            <span>INSTANT DISPATCH TO YOUR PHONE AND EMAIL</span>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-black text-white p-3 font-mono text-[9px] font-black uppercase text-center border-t-4 border-black">
          CINEPREMIUM NEPAL • SECURE DIGITAL TRANSACTION ENGINE
        </div>
      </motion.div>
    </div>
  );
}
