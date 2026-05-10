'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, CalendarDays } from 'lucide-react';
import { login as loginAction } from '../actions/auth';

export default function LoginPage() {
  const [pin, setPin] = useState<string[]>(['', '', '', '']);
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();

  useEffect(() => { inputRefs.current[0]?.focus(); }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    setError(false);
    if (value && index < 3) inputRefs.current[index + 1]?.focus();
    if (index === 3 && value) handleSubmit([...newPin.slice(0, 3), value].join(''));
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const handleSubmit = async (fullPin: string) => {
    const res = await loginAction(fullPin);
    if (res.success) {
      router.replace('/');
    } else {
      setError(true);
      setShake(true);
      setPin(['', '', '', '']);
      setTimeout(() => { setShake(false); inputRefs.current[0]?.focus(); }, 500);
    }
  };

  return (
    <div className="min-h-screen bg-navy bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-navy via-[#1a2942] to-[#E85D3F]/30 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="w-full max-w-sm">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 shadow-soft">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-terracotta-400 to-terracotta-600 flex items-center justify-center shadow-lg shadow-terracotta/20">
              <CalendarDays className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="font-bold text-2xl text-white text-center mb-1">Pulling Schedule Viewer</h1>
          <p className="text-sm text-slate-300 text-center mb-8">Testing Coordination System</p>
          <div className="space-y-4">
            <p className="text-sm text-slate-300 text-center font-medium">Enter PIN to access</p>
            <motion.div animate={shake ? { x: [0, -10, 10, -10, 10, 0] } : {}} transition={{ duration: 0.5 }} className="flex justify-center gap-3">
              {pin.map((digit, i) => (
                <input key={i} ref={(el) => { inputRefs.current[i] = el; }} type="password" inputMode="numeric" maxLength={1} value={digit}
                  onChange={(e) => handleChange(i, e.target.value)} onKeyDown={(e) => handleKeyDown(i, e)}
                  className={`w-14 h-16 text-center text-2xl font-bold rounded-xl border-2 bg-white/10 text-white transition-all outline-none
                    ${error ? 'border-red-500' : digit ? 'border-terracotta' : 'border-white/20 focus:border-terracotta'}`} />
              ))}
            </motion.div>
            <AnimatePresence>
              {error && (
                <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center text-sm text-red-400 font-medium">
                  Invalid PIN. Please try again.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <button onClick={() => handleSubmit(pin.join(''))} disabled={pin.some((d) => !d)}
            className="w-full mt-6 py-3.5 rounded-xl bg-terracotta hover:bg-terracotta-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold transition-all active:scale-[0.98] shadow-lg shadow-terracotta/20">
            Access
          </button>
          <div className="flex items-center justify-center gap-2 mt-6 text-slate-400">
            <Lock className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">Secure session-based access</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
