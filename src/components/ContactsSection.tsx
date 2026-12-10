import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, Phone, Instagram, Navigation, ChevronRight } from 'lucide-react';
import { BranchInfo, SEMEY_BRANCHES } from '../data/menuData';

export const ContactsSection: React.FC = () => {
  const [selectedBranch, setSelectedBranch] = useState<BranchInfo>(SEMEY_BRANCHES[0]);

  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    selectedBranch.mapQuery
  )}&hl=ru&z=16&output=embed`;

  const googleMapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    selectedBranch.mapQuery
  )}`;

  return (
    <section id="contacts" className="py-16 sm:py-24 bg-[#F8F8F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0A665C]">
              География сети • г. Семей
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111817] mt-1">
              Кофейни на карте
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="tel:+77005785544"
              className="inline-flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl border border-[#111817]/10 text-sm font-bold text-[#111817] hover:border-[#0A665C] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#0A665C]" />
              +7 (700) 578-55-44
            </a>
            <a
              href="https://instagram.com/monacocoffee.semey"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl border border-[#111817]/10 text-sm font-bold text-[#111817] hover:border-[#0A665C] transition-colors"
            >
              <Instagram className="w-4 h-4 text-[#0A665C]" />
              @monacocoffee.semey
            </a>
          </div>
        </div>

        {/* Coffee Boom Style Split Map Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Scrollable List of all 8 Branches */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-4 sm:p-5 border border-[#111817]/8 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {SEMEY_BRANCHES.map((branch) => {
                const isActive = selectedBranch.id === branch.id;
                return (
                  <button
                    key={branch.id}
                    onClick={() => setSelectedBranch(branch)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      isActive
                        ? 'bg-[#0A665C] text-white border-[#0A665C] shadow-sm'
                        : 'bg-[#F8F8F6] text-[#111817] border-transparent hover:border-[#0A665C]/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <MapPin
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          isActive ? 'text-[#6EE7C8]' : 'text-[#0A665C]'
                        }`}
                      />
                      <div>
                        <p className="text-sm font-extrabold">{branch.address}</p>
                        <p
                          className={`text-xs flex items-center gap-1 mt-0.5 ${
                            isActive ? 'text-white/80' : 'text-[#111817]/60'
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          {branch.hours} • Ежедневно
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#6EE7C8]' : 'text-[#111817]/30'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <motion.a
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              href={googleMapsDirectionsUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3.5 px-5 rounded-xl bg-[#111817] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#0A665C] transition-colors"
            >
              <Navigation className="w-4 h-4 text-[#6EE7C8]" />
              Маршрут в Google Maps ({selectedBranch.label})
            </motion.a>
          </div>

          {/* Right: Interactive Google Maps Embed */}
          <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[480px] rounded-3xl overflow-hidden border border-[#111817]/10 shadow-sm bg-[#E3DDD3]/40">
            <iframe
              key={selectedBranch.id}
              title={`MONACO COFFEE — ${selectedBranch.address}`}
              src={googleMapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="w-full h-full min-h-[380px] sm:min-h-[480px] border-0"
            />

            {/* Active Branch Badge */}
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 sm:right-auto bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl border border-[#111817]/10 shadow-lg flex items-center gap-3">
              <img
                src="/images/monaco-logo.png"
                alt="MONACO COFFEE"
                className="w-10 h-10 rounded-xl object-cover bg-black shrink-0"
              />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0A665C]">
                  MONACO COFFEE • Семей
                </p>
                <p className="text-sm font-bold text-[#111817]">
                  {selectedBranch.address}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
