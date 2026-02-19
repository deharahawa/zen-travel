'use client';

import { motion } from 'framer-motion';

export function ItinerarySkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      {/* Header skeleton */}
      <div className="w-full h-56 rounded-3xl bg-slate-800/50" />

      {/* Summary skeleton */}
      <div className="mx-2 space-y-4">
        <div className="h-4 bg-slate-800/50 rounded-full w-3/4" />
        <div className="h-8 bg-slate-800/50 rounded-full w-48" />
      </div>

      {/* Cards skeleton */}
      <div className="mx-2 space-y-4 mt-8">
        {[1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex gap-3 items-start"
          >
            {/* Time placeholder */}
            <div className="w-8 space-y-1 pt-4 shrink-0">
              <div className="h-3 bg-slate-800/50 rounded w-full" />
              <div className="h-2 bg-slate-800/30 rounded w-2/3 ml-auto" />
            </div>
            {/* Dot */}
            <div className="w-2 h-2 rounded-full bg-slate-700 mt-5 shrink-0" />
            {/* Card */}
            <div className="flex-1 h-32 rounded-2xl bg-slate-800/30 border border-slate-800/50" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
