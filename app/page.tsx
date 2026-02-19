'use client';

// Note: In Next.js 13+ App Router, pages are Server Components by default.
// However, since we are using client-side hooks like useTripData, we need 'use client'.
// Alternatively, we could fetch data on the server and pass it down.
// Given the current architecture uses `useTripData` (SWR/Client), we keep it client-side for now.
// If we want `activitityDrawer` etc to work, `DayView` is also client.

import { useState } from 'react';
import Image from 'next/image';
import { DayHeader } from '@/components/DayHeader';
import { FloatingMenu } from '@/components/FloatingMenu';
import { ItinerarySkeleton } from '@/components/ItinerarySkeleton';
import { DayView } from '@/components/DayView';
import { useTripRealtime } from '@/hooks/useTripRealtime';
import { PollDrawer } from '@/components/PollDrawer';
import { useTripData } from '@/hooks/useTripData';
import { AnimatePresence, motion } from 'framer-motion';
import { mapDayRowToUI } from '@/lib/mappers';
import type { DayPlan } from '@/app/types';

// Header images by index
const dayImages = [
  '/assets/toquio.png',
  '/assets/shibuya.png',
  '/assets/osaka.png',
  '/assets/fuji.png',
  '/assets/tenri.png',
];

// ── Fallback mock data ────────────────────────────────────────
const MOCK_DAY_TEMPLATE: DayPlan = {
  date: '2024-04-12',
  summary: 'Um dia de muita caminhada seguido por uma noite relaxante.',
  fatigue_score: 45,
  activities: [
    {
      id: '1',
      title: 'MOCK: Café Matinal @ Fuglen',
      description: 'Café norueguês icônico. Perfeito para começar devagar.',
      type: 'anchor',
      weather_suitability: ['indoor', 'covered_outdoor'],
      effort: 'chill',
      location: { lat: 35.66, lng: 139.69, address: 'Shibuya, Tokyo' },
      time_slot: { start: '09:00', end: '10:00' },
      tags: ['café', 'vibes'],
    },
    {
      id: '2',
      title: 'MOCK: Caminhada no Parque Yoyogi',
      description: 'Sakuras estão no auge. Bom para uma volta de 3km.',
      type: 'suggestion',
      weather_suitability: ['outdoor'],
      effort: 'moderate',
      location: { lat: 35.67, lng: 139.69, address: 'Yoyogi, Tokyo' },
      tags: ['parque', 'natureza', 'foto'],
    },
    {
      id: '3',
      title: 'MOCK: Almoço @ Afuri Ramen',
      description: 'Ramen Yuzu-shio. Leve e refrescante.',
      type: 'anchor',
      weather_suitability: ['indoor'],
      effort: 'chill',
      location: { lat: 35.64, lng: 139.7, address: 'Ebisu, Tokyo' },
      time_slot: { start: '12:30', end: '13:30' },
      tags: ['comida', 'ramen'],
    },
    {
      id: '4',
      title: 'MOCK: Santuário Meiji Jingu',
      description: 'Local histórico. Exige bastante caminhada.',
      type: 'suggestion',
      weather_suitability: ['outdoor'],
      effort: 'intense',
      location: { lat: 35.67, lng: 139.69, address: 'Harajuku, Tokyo' },
      tags: ['cultura', 'história'],
    },
    {
      id: '5',
      title: 'MOCK: Compras na Cat Street',
      description: 'Boutiques hip. Ótimo para ver vitrines ou fotografia de rua.',
      type: 'suggestion',
      weather_suitability: ['outdoor'],
      effort: 'moderate',
      location: { lat: 35.66, lng: 139.7, address: 'Harajuku, Tokyo' },
      tags: ['compras', 'moda'],
    },
  ],
};

// Generate a few mock days for the carousel
const MOCK_DAYS = [
    { ...MOCK_DAY_TEMPLATE, id: 'mock-1', date: '2024-04-12' },
    { ...MOCK_DAY_TEMPLATE, id: 'mock-2', date: '2024-04-13', summary: 'Dia 2: Aventura em Electric Town', activities: [] },
    { ...MOCK_DAY_TEMPLATE, id: 'mock-3', date: '2024-04-14', summary: 'Dia 3: Tradição em Asakusa' },
];

// ── Helper: format date for header ────────────────────────────
function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function Home() {
  // Using env var as single source of truth for validation
  const tripId = process.env.NEXT_PUBLIC_DEFAULT_TRIP_ID || null;

  const { days, isLoading, error, refresh } = useTripData(tripId);
  const { activePoll, status: realtimeStatus } = useTripRealtime(tripId); // Realtime Sync
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const changeDay = (newIndex: number) => {
    // Check inside to avoid stale closure if needed, though days is from useTripData
    setDirection(newIndex > activeDayIndex ? 1 : -1);
    setActiveDayIndex(newIndex);
  };

  // Loading state
  if (isLoading && tripId) {
    return (
      <main className="min-h-screen p-6 max-w-md mx-auto">
        <ItinerarySkeleton />
      </main>
    );
  }

  // Determine data source: Supabase or fallback mock
  const hasLiveData = !isLoading && !error && days.length > 0;
  
  // Unified display days (Real or Mock)
  // DEMO MODE: If we have NO real days, show Mock Trip so user can test navigation
  const useMockData = !hasLiveData;
  const displayDays = useMockData ? MOCK_DAYS : days;
  const currentDay = displayDays[activeDayIndex];

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
      transition: { duration: 0.3 }
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95,
      transition: { duration: 0.3 }
    })
  };

  // Use mapper if live data, else mock
  const dayPlan: DayPlan = hasLiveData
    ? mapDayRowToUI(currentDay as any)
    : (currentDay as unknown as DayPlan);

  const dayNumber = String(activeDayIndex + 1).padStart(2, '0');
  const dayDate = formatDate(dayPlan.date);
  const dayImage = dayImages[activeDayIndex % dayImages.length];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 pb-32 relative overflow-hidden">
       {/* Background */}
       <div className="fixed inset-0 z-0">
         <Image 
           src="/zen-fuji-background.png" 
           alt="Background" 
           fill 
           className="object-cover opacity-20"
           priority
         />
         <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/50 to-slate-950" />
       </div>

       <div className="relative z-10">
         {/* ... Header ... */}
         
         {displayDays.length > 0 ? (
           <>
             <DayHeader 
               dayNumber={dayNumber}
               date={dayDate} 
               image={dayImage}
               location="Tokyo, Japan"
               temperature={24}
               condition="cloudy"
               onPrev={activeDayIndex > 0 ? () => changeDay(activeDayIndex - 1) : undefined}
               onNext={activeDayIndex < displayDays.length - 1 ? () => changeDay(activeDayIndex + 1) : undefined}
             />

             {/* ... Day Selector (Carousel Indicators) ... */}
             {displayDays.length > 1 && (
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2 px-4 justify-center">
                  {displayDays.map((day: any, i: number) => (
                    <button
                      key={day.id || i}
                      onClick={() => changeDay(i)}
                      className={`relative shrink-0 w-3 h-3 rounded-full transition-all ${
                        i === activeDayIndex
                          ? 'bg-zen-rose scale-125 shadow-[0_0_10px_rgba(255,29,141,0.5)]'
                          : 'bg-slate-700 hover:bg-slate-500'
                      }`}
                    >
                        <span className="sr-only">Day {i + 1}</span>
                    </button>
                  ))}
                </div>
             )}

             {/* Error banner */}
             {error && (
                <div className="mb-6 mx-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
                  ⚠ {error} — Exibindo modo de demonstração.
                </div>
             )}
             
             {/* Interactive Day View (Animation Only, No Drag) */}
             <div className="relative min-h-[500px]">
                <AnimatePresence initial={false} custom={direction} mode="wait">
                    <motion.div
                        key={activeDayIndex}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="absolute w-full"
                    >
                        <DayView dayPlan={dayPlan} />
                    </motion.div>
                </AnimatePresence>
             </div>
           </>
         ) : (
           <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 space-y-6">
              <div className="w-24 h-24 rounded-full bg-slate-800/50 flex items-center justify-center mb-4 border border-white/5">
                 <Image src="/logo.png" width={48} height={48} alt="ZenTravel" className="opacity-50" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Sua Jornada Começa Aqui</h2>
                <p className="text-slate-400 max-w-xs mx-auto">
                  Você ainda não tem nenhum dia planejado. Use o <strong>Concierge</strong> para criar seu primeiro roteiro.
                </p>
              </div>
           </div>
         )}
 
         <FloatingMenu 
            tripId={tripId || undefined} 
            dayId={currentDay?.id} 
            onTripUpdate={refresh} 
         />
         
         {/* Global Poll Drawer (Realtime) */}
         <PollDrawer poll={activePoll} />
       </div>
    </main>
  );
}
