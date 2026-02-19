'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { MapPin, Cloud, Sun, CloudRain, ChevronLeft, ChevronRight } from 'lucide-react';

interface DayHeaderProps {
  dayNumber: string;
  date: string;
  image?: string;
  location?: string;
  temperature?: number;
  condition?: string;
  onNext?: () => void;
  onPrev?: () => void;
}

export function DayHeader({ 
  dayNumber, 
  date, 
  image = '/assets/toquio.png',
  location,
  temperature,
  condition,
  onNext,
  onPrev
}: DayHeaderProps) {
  
  // Simple condition icon mapping
  const WeatherIcon = condition?.includes('rain') ? CloudRain : condition?.includes('cloud') ? Cloud : Sun;

  return (
    <div className="relative w-full h-64 rounded-3xl overflow-hidden mb-8 shadow-2xl shadow-zen-rose/10 group">
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={image}
          alt="Day destination"
          fill
          priority
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {/* Gradients */}
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/80 to-transparent" />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Navigation Overlays */}
      {onPrev && (
        <button 
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 backdrop-blur-md p-3 rounded-full text-white/50 hover:text-white transition-all border border-white/5 z-20"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}
      
      {onNext && (
        <button 
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 backdrop-blur-md p-3 rounded-full text-white/50 hover:text-white transition-all border border-white/5 z-20"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Text Content */}
      <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between pointer-events-none">
         {/* Left: Location & Weather */}
         <div className="space-y-2 pointer-events-auto">
            {location && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-1.5 text-slate-300 text-sm font-medium backdrop-blur-md bg-black/30 px-3 py-1.5 rounded-full w-fit border border-white/10"
              >
                <MapPin className="w-3.5 h-3.5 text-zen-rose" />
                {location}
              </motion.div>
            )}
            
            {(temperature !== undefined || condition) && (
               <motion.div 
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: 0.1 }}
                 className="flex items-center gap-1.5 text-slate-300 text-sm font-medium backdrop-blur-md bg-black/30 px-3 py-1.5 rounded-full w-fit border border-white/10"
               >
                 <WeatherIcon className="w-3.5 h-3.5 text-blue-300" />
                 {temperature}°C • {condition}
               </motion.div>
            )}
         </div>

         {/* Right: Day & Date */}
         <div className="text-right pointer-events-auto">
            <motion.h1
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-6xl font-serif text-white leading-none mb-1 drop-shadow-lg tracking-tighter"
            >
              DIA {dayNumber}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-xl font-serif text-zen-rose tracking-widest uppercase"
            >
              {date}
            </motion.p>
         </div>
      </div>
    </div>
  );
}
