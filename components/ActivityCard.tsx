'use client';

import { useState } from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import { clsx } from 'clsx';
import { MapPin, Sun, Cloud, CloudRain, ChevronRight, X } from 'lucide-react';
import { Activity } from '@/app/types';

interface ActivityCardProps {
  activity: Activity;
  isLast?: boolean;
  onBump?: (id: string) => void;
  onDismiss?: (id: string) => void;
  onClick?: () => void;
}

export function ActivityCard({ activity, isLast, onBump, onDismiss, onClick }: ActivityCardProps) {
  const isAnchor = activity.type === 'anchor';
  const [isDragging, setIsDragging] = useState(false);

  const x = useMotionValue(0);
  const cardOpacity = useTransform(x, [-150, 0, 150], [0.4, 1, 0.4]);
  const cardScale = useTransform(x, [-150, 0, 150], [0.96, 1, 0.96]);
  const revealRightOpacity = useTransform(x, [0, 60, 120], [0, 0.6, 1]);
  const revealLeftOpacity = useTransform(x, [0, -60, -120], [0, 0.6, 1]);



  const getWeatherIcon = (suitability: Activity['weather_suitability']) => {
    if (suitability.includes('outdoor')) return <Sun className="w-3 h-3 text-amber-300" />;
    if (suitability.includes('covered_outdoor')) return <Cloud className="w-3 h-3 text-slate-400" />;
    return <CloudRain className="w-3 h-3 text-blue-400" />;
  };

  const handleDragStart = () => setIsDragging(true);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    if (info.offset.x > 120 && onBump) {
      onBump(activity.id);
    } else if (info.offset.x < -120 && onDismiss) {
      onDismiss(activity.id);
    }
  };

  return (
    <>
      {/* ============ MOBILE LAYOUT (< sm) ============ */}
      <div className="sm:hidden relative">
        {/* Connecting line to next card */}
        {!isLast && (
          <div className="absolute left-4 top-0 bottom-0 -z-10">
            <div className={clsx(
              "w-[1px] h-full",
              isAnchor ? "bg-zen-rose/20" : "border-l border-dashed border-slate-700"
            )} />
          </div>
        )}

        {/* Time + Dot row (above the card) */}
        <div className="flex items-center gap-2 mb-2 pl-1">
          {/* Dot */}
          <div className={clsx(
            "w-2 h-2 rounded-full border-[1.5px] shrink-0 relative z-10",
            isAnchor
              ? "bg-slate-900 border-zen-rose shadow-[0_0_8px_rgba(255,29,141,0.4)]"
              : "bg-slate-900 border-slate-600"
          )} />
          {/* Time or FLEX */}
          {activity.time_slot ? (
            <span className="text-[11px] font-bold text-zen-rose font-mono">
              {activity.time_slot.start} – {activity.time_slot.end}
            </span>
          ) : (
            <span className="text-[10px] font-mono text-slate-600 uppercase tracking-wider">
              Flexible
            </span>
          )}
        </div>

        {/* Card — full width, indented past the line */}
        <div className="ml-8 mb-2 relative">
          {/* Right-swipe reveal */}
          {!isAnchor && (
            <motion.div
              style={{ opacity: revealRightOpacity }}
              className="absolute inset-0 rounded-2xl bg-zen-rose/10 border border-zen-rose/30 flex items-center justify-end pr-4 pointer-events-none z-10"
            >
              <div className="flex items-center gap-1 text-zen-rose text-[10px] font-bold uppercase tracking-wider">
                <span>Tomorrow</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </motion.div>
          )}
          {/* Left-swipe reveal */}
          {!isAnchor && (
            <motion.div
              style={{ opacity: revealLeftOpacity }}
              className="absolute inset-0 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-start pl-4 pointer-events-none z-10"
            >
              <div className="flex items-center gap-1 text-red-400 text-[10px] font-bold uppercase tracking-wider">
                <X className="w-3.5 h-3.5" />
                <span>Skip</span>
              </div>
            </motion.div>
          )}
          {/* Card body */}
          <motion.div
            layout
            style={{
              x,
              opacity: !isAnchor ? cardOpacity : undefined,
              scale: !isAnchor ? cardScale : undefined,
            }}
            drag={!isAnchor ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onTap={() => !isDragging && onClick?.()}
            className={clsx(
              "relative group overflow-hidden transition-all duration-200 cursor-grab active:cursor-grabbing",
              "rounded-2xl border backdrop-blur-md active:scale-95",
              isAnchor
                ? "bg-slate-800/40 border-slate-700/50 shadow-lg"
                : "bg-white/[0.03] border-white/5 hover:border-zen-rose/20",
              isDragging && !isAnchor && "shadow-[0_0_20px_rgba(255,29,141,0.15)]",
            )}
          >
            <div className="p-4">
              <div className="flex justify-between items-start mb-1.5">
                <div className="flex-1 pr-2">
                   <h3 className={clsx(
                     "text-sm font-medium leading-tight mb-1",
                     isAnchor ? "text-slate-100" : "text-slate-300"
                   )}>
                     {activity.title}
                   </h3>
                   
                   {/* Slice 9: Review Feedback */}
                   {activity.completed_at && (
                     <div className="flex items-center gap-2">
                        {activity.rating && (
                          <div className="flex items-center gap-0.5 text-amber-400">
                             <span className="text-xs font-bold">{activity.rating}</span>
                             <Sun className="w-3 h-3 fill-amber-400 stroke-none" /> 
                             {/* Reusing Sun icon as Star for now or import Star? */}
                          </div>
                        )}
                        {activity.cost_actual && (
                           <div className="text-[10px] font-mono text-zen-rose">
                              ¥{activity.cost_actual.toLocaleString()}
                           </div>
                        )}
                     </div>
                   )}
                </div>
                <div className="p-1 rounded-full bg-white/5 border border-white/5 shrink-0">
                  {getWeatherIcon(activity.weather_suitability)}
                </div>
              </div>
              <p className="text-xs text-slate-400 mb-3 line-clamp-2">
                {activity.description}
              </p>
              <div className="flex items-center justify-end">
                <div className="flex items-center gap-1 text-[10px] text-slate-600 font-mono uppercase tracking-wider">
                  <MapPin className="w-2.5 h-2.5" />
                  {activity.location.address.split(',')[0]}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ============ DESKTOP LAYOUT (>= sm) ============ */}
      <div className="hidden sm:flex gap-4 relative">
        {/* Timeline Line */}
        <div className="absolute left-[3.5rem] top-0 bottom-0 flex justify-center w-6 -z-10">
          {!isLast && (
            <div className={clsx(
              "w-[1px] h-full",
              isAnchor ? "bg-zen-rose/20" : "border-l border-dashed border-slate-700"
            )} />
          )}
        </div>

        {/* Left Column: Time */}
        <div className="w-14 flex flex-col items-end pt-5 text-right shrink-0">
          {activity.time_slot ? (
            <>
              <span className="text-lg font-bold text-zen-rose leading-none">
                {activity.time_slot.start}
              </span>
              <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                {activity.time_slot.end}
              </span>
            </>
          ) : (
            <span className="text-xs font-mono text-slate-600 rotate-[-90deg] mt-6 origin-center whitespace-nowrap">
              FLEX
            </span>
          )}
        </div>

        {/* Timeline Node */}
        <div className="w-6 flex flex-col items-center pt-6 shrink-0 relative">
          <div className={clsx(
            "w-3 h-3 rounded-full border-2 z-10",
            isAnchor
              ? "bg-slate-900 border-zen-rose shadow-[0_0_10px_rgba(255,29,141,0.4)]"
              : "bg-slate-900 border-slate-600"
          )} />
        </div>

        {/* Right Column: Card wrapper */}
        <div className="flex-1 mb-6 relative">
          {!isAnchor && (
            <motion.div
              style={{ opacity: revealRightOpacity }}
              className="absolute inset-0 rounded-3xl bg-zen-rose/10 border border-zen-rose/30 flex items-center justify-end pr-4 pointer-events-none"
            >
              <div className="flex items-center gap-1.5 text-zen-rose text-xs font-bold uppercase tracking-wider">
                <span>Tomorrow</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </motion.div>
          )}
          {!isAnchor && (
            <motion.div
              style={{ opacity: revealLeftOpacity }}
              className="absolute inset-0 rounded-3xl bg-red-500/10 border border-red-500/30 flex items-center justify-start pl-4 pointer-events-none"
            >
              <div className="flex items-center gap-1.5 text-red-400 text-xs font-bold uppercase tracking-wider">
                <X className="w-4 h-4" />
                <span>Skip</span>
              </div>
            </motion.div>
          )}
          <motion.div
            layout
            style={{
              x,
              opacity: !isAnchor ? cardOpacity : undefined,
              scale: !isAnchor ? cardScale : undefined,
            }}
            drag={!isAnchor ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onTap={() => !isDragging && onClick?.()}
            className={clsx(
              "relative group overflow-hidden transition-all duration-200 cursor-grab active:cursor-grabbing",
              "rounded-3xl border backdrop-blur-md active:scale-95",
              isAnchor
                ? "bg-slate-800/40 border-slate-700/50 shadow-lg"
                : "bg-white/[0.03] border-white/5 hover:border-zen-rose/20",
              isDragging && !isAnchor && "shadow-[0_0_20px_rgba(255,29,141,0.15)]"
            )}
          >
            <div className="p-5">
              <div className="flex justify-between items-start mb-2">
                <h3 className={clsx(
                  "text-base font-medium leading-tight",
                  isAnchor ? "text-slate-100" : "text-slate-300"
                )}>
                  {activity.title}
                </h3>
                <div className="ml-2 p-1.5 rounded-full bg-white/5 border border-white/5">
                  {getWeatherIcon(activity.weather_suitability)}
                </div>
              </div>
              <p className="text-sm text-slate-400 mb-4 line-clamp-2">
                {activity.description}
              </p>
              <div className="flex items-center justify-end">
                <div className="flex items-center gap-1 text-[10px] text-slate-600 font-mono uppercase tracking-wider">
                  <MapPin className="w-3 h-3" />
                  {activity.location.address.split(',')[0]}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
