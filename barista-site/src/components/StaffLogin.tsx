import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { SEMEY_BRANCHES, StaffSession } from '../types';

interface StaffLoginProps {
  onLogin: (session: StaffSession) => void;
}

const DEMO_PIN = '1111';

export const StaffLogin: React.FC<StaffLoginProps> = ({ onLogin }) => {
  const [branch, setBranch] = useState<string>('ALL');
  const [pin, setPin] = useState<string>('1111');
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() !== DEMO_PIN) {
      setError('Неверный PIN-код смены (для демо введите 1111)');
      return;
    }
    onLogin({
      role: branch === 'ALL' ? 'manager' : 'barista',
      branch,
    });
  };

  return (
    <div className="min-h-screen bg-[#111817] text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#0A665C]/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#6EE7C8]/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-[#182220] border border-white/10 rounded-3xl p-7 sm:p-9 shadow-2xl relative z-10"
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3 mb-7">
          <div className="w-16 h-16 rounded-2xl bg-black overflow-hidden border border-[#6EE7C8]/40 shadow-lg">
            <img
              src="/images/monaco-logo.png"
              alt="MONACO POS"
              className="w-full h-full object-cover scale-110"
            />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0A665C]/40 border border-[#6EE7C8]/25 text-[#6EE7C8] text-[11px] font-extrabold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              Терминал персонала
            </span>
            <h1 className="text-2xl font-extrabold mt-2 tracking-tight">
              MONACO BARISTA POS
            </h1>
            <p className="text-xs text-white/60 mt-1">
              Система приёма и выдачи онлайн-заказов сети в г. Семей
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="login-branch"
              className="block text-xs font-extrabold uppercase tracking-wider text-white/65 mb-2"
            >
              Рабочая точка / Филиал
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#6EE7C8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="login-branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-[#111817] border border-white/15 text-sm font-bold text-white focus:outline-none focus:border-[#6EE7C8] cursor-pointer"
              >
                <option value="ALL">Все филиалы (Управляющий сети — 8)</option>
                {SEMEY_BRANCHES.map((b) => (
                  <option key={b.id} value={b.address}>
                    Касса: {b.address}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="login-pin"
                className="text-xs font-extrabold uppercase tracking-wider text-white/65"
              >
                PIN-код смены
              </label>
              <span className="text-[11px] text-[#6EE7C8] font-bold">
                Демо PIN: 1111
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6EE7C8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-pin"
                type="password"
                inputMode="numeric"
                maxLength={6}
                required
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError('');
                }}
                placeholder="••••"
                className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-[#111817] border border-white/15 text-base font-extrabold tracking-[0.35em] text-white focus:outline-none focus:border-[#6EE7C8]"
              />
            </div>
            {error && <p className="text-xs text-red-400 font-semibold mt-2">{error}</p>}
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full py-4 rounded-xl bg-[#6EE7C8] hover:bg-[#5adbb9] text-[#111817] text-sm font-extrabold transition-colors flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            Открыть смену бариста
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};
