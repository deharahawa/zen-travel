'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { DayPlan, Activity } from '@/app/types';
import { DayVisualizer } from './DayVisualizer';
import { FatigueMonitor } from './FatigueMonitor';
import { calculateDayStats } from '@/lib/travel-logic';

interface DayViewProps {
  dayPlan: DayPlan;
}

export function DayView({ dayPlan }: DayViewProps) {
  // We initialize with the passed dayPlan, but we don't sync back up in this Slice.
  // In a real app, we'd use a server action or context to persist deletion.
  // For now, we just want reactive UI.
  
  // Note: DayVisualizer has its own state. We need to lift it or key it.
  // Ideally, DayVisualizer should accept `activities` and `onUpdate`.
  // But modifying DayVisualizer might break other things if not careful.
  // Let's modify DayVisualizer to be controlled if props are passed, or uncontrolled if not?
  // Easier: simpler logic. We'll duplicate the state here and pass it down.
  // But DayVisualizer logic is complex (animations). 
  
  // Revised approach:
  // ActivityDrawer and FatigueMonitor are siblings.
  // We can't easily extract state from DayVisualizer without refactoring it.
  // So we will refactor DayVisualizer to being a "Controlled Component" partially.
  
  // Actually, DayVisualizer currently renders `activities` state.
  // We will rewrite DayVisualizer to accept `onChange` callback that notifies parent of changes.
  
  // Let's assume we will pass `onActivityChange` to DayVisualizer.
  // But DayVisualizer keeps its own state.
  
  const [activities, setActivities] = useState<Activity[]>(dayPlan.activities);
  
  const vibeScore = useMemo(() => calculateDayStats(activities), [activities]);

  const handleActivityUpdate = (newActivities: Activity[]) => {
    setActivities(newActivities);
  };

  return (
    <>
      <div className="mb-8 mx-2 relative z-10">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-slate-400 text-sm leading-relaxed italic border-l-2 border-zen-rose/30 pl-3 mb-6"
        >
          &quot;{dayPlan.summary}&quot;
        </motion.p>

        <div className="glass-panel rounded-full px-3 py-1 shadow-lg backdrop-blur-xl border border-white/5 inline-block w-full max-w-xs">
          <FatigueMonitor score={vibeScore} />
        </div>
      </div>

      <section className="relative z-0 mx-2">
        <h3 className="text-[10px] font-bold text-zen-rose/80 uppercase tracking-[0.2em] mb-6 pl-4 flex items-center gap-2">
          <span className="w-8 h-[1px] bg-zen-rose/50"></span>
          Your Flow
        </h3>
        
        {/* We need to update DayVisualizer to accept `onActivitiesChange` or similar */}
        {/* Or we just key it to force re-render? No, animation state. */}
        {/* Best: Pass `activities` and `setActivities` (Controlled). */}
        <DayVisualizer 
            initialActivities={activities} // This is just initial
            // We need to refactor DayVisualizer to be controlled.
            // For this slice, I will use a refactored DayVisualizer that accepts `activities` prop?
            // Currently DayVisualizer takes `initialActivities` and uses internal state.
            // I'll add `onUpdate` prop to DayVisualizer.
            onUpdate={handleActivityUpdate}
        />
      </section>
    </>
  );
}
