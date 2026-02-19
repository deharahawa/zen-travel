'use client';

import { getStaminaColor } from '@/lib/travel-logic';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { HeartPulse } from 'lucide-react';

interface FatigueMonitorProps {
  score: number; // 0-100 (Energy Level "Vibe")
}

export function FatigueMonitor({ score }: FatigueMonitorProps) {
  // score is now confirmed to be Vibe (Energy)
  // If we receive "Fatigue", we might need to invert, but assuming we calculate Vibe directly now.
  // The user prompt said: "drains stamina... restores stamina... calculated score (0-100)"
  // So 'score' = Stamina/Vibe.
  
  const colorClass = getStaminaColor(score);
  
  return (
    <div className="flex items-center gap-3 px-1 py-1">
      {/* Label and Icon - Computed to be minimal */}
      <div className="flex items-center gap-1.5 text-zen-rose">
         <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
         >
            <HeartPulse className="w-4 h-4 drop-shadow-[0_0_5px_rgba(253,164,175,0.5)]" />
         </motion.div>
         <span className="text-[10px] font-bold tracking-widest uppercase text-zen-rose/80 hidden sm:inline">
            Vibe
         </span>
      </div>

      {/* The "Vibe Line" - Slimmer height */}
      <div className="flex-1 h-1 bg-slate-800/80 rounded-full overflow-hidden backdrop-blur-sm shadow-inner relative">
         {/* Glow Layer */}
         <motion.div 
            className={cn("absolute top-0 bottom-0 left-0 bg-gradient-to-r transition-all duration-1000", colorClass)}
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
         />
      </div>
      
      <span className="text-[10px] font-mono text-purple-300/80 w-8 text-right">
        {Math.round(score)}%
      </span>
    </div>
  );
}
