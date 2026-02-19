'use client';

import { Drawer } from 'vaul';
import { Activity } from '@/app/types';
import { MapPin, Navigation, Car, Check, Clock, Tag } from 'lucide-react';
import { formatTagName } from '@/lib/travel-logic';
import { useState } from 'react';
import { ReviewModal, ReviewData } from './ReviewModal';

interface ActivityDrawerProps {
  activity: Activity | null;
  isOpen: boolean;
  onClose: () => void;
  onCheckIn?: (data: ReviewData) => Promise<void>;
}

export function ActivityDrawer({ activity, isOpen, onClose, onCheckIn }: ActivityDrawerProps) {
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  if (!activity) return null;

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.title + ' ' + activity.location.address)}`;
  // Uber deep link (simplified)
  const uberUrl = `https://m.uber.com/ul/?action=setPickup&client_id=zen-travel&pickup=my_location&dropoff[latitude]=${activity.location.lat}&dropoff[longitude]=${activity.location.lng}&dropoff[nickname]=${encodeURIComponent(activity.title)}`;

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
        <Drawer.Content className="bg-slate-900 border-t border-white/10 flex flex-col rounded-t-[32px] mt-24 fixed bottom-0 left-0 right-0 max-h-[96vh] z-50 focus:outline-none">
          
          {/* Handle */}
          <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-slate-700 mt-4 mb-4" />
          
          <div className="flex-1 overflow-y-auto p-6 pb-20 space-y-6">
            
            {/* Header */}
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                   {activity.time_slot && (
                      <div className="flex items-center gap-1.5 text-zen-rose font-mono text-xs uppercase tracking-wider font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        {activity.time_slot.start} - {activity.time_slot.end}
                      </div>
                   )}
                   <h2 className="text-2xl font-bold text-white leading-tight pr-4">
                     {activity.title}
                   </h2>
                </div>
                <div className="p-2 bg-slate-800 rounded-full border border-white/5 shadow-lg">
                  {/* Category Icon Placeholder - could use getTagIcon here if we moved it to utils */}
                  <Tag className="w-5 h-5 text-slate-400" />
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <MapPin className="w-4 h-4 text-slate-500" />
                <span>{activity.location.address}</span>
              </div>
            </div>

            {/* Tags Grid */}
            <div className="flex flex-wrap gap-2">
               {activity.tags.map(tag => (
                 <span key={tag} className="px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-400 capitalize">
                   {formatTagName(tag)}
                 </span>
               ))}
            </div>

            {/* Description - Moved up since map is gone */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/5 text-slate-300 leading-relaxed text-sm">
               &quot;{activity.description}&quot;
            </div>

          </div>

          {/* Footer Action Bar */}
          <div className="p-4 border-t border-white/10 bg-slate-950/80 backdrop-blur-xl absolute bottom-0 left-0 right-0 flex items-center gap-3 safe-area-bottom">
            <a 
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-center flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20 active:scale-95 transition-all"
            >
              <Navigation className="w-4 h-4" />
              Navegar
            </a>
            
            <a 
              href={uberUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-center flex items-center justify-center gap-2 border border-white/5 active:scale-95 transition-all"
            >
              <Car className="w-4 h-4" />
              Uber
            </a>

            <button 
              onClick={() => setIsReviewOpen(true)}
              className="p-3.5 rounded-xl bg-slate-800 border border-white/5 text-slate-500 hover:text-green-400 hover:border-green-500/50 transition-all group active:scale-95 flex items-center gap-2"
            >
              <Check className="w-5 h-5 group-hover:scale-110 transition-transform" />
              {activity.completed_at && <span className="text-xs font-bold uppercase tracking-wider">Feito</span>}
            </button>
          </div>
          
          <ReviewModal 
            isOpen={isReviewOpen}
            onClose={() => setIsReviewOpen(false)}
            activityTitle={activity.title}
            activityId={activity.id}
            onSubmit={async (data) => {
               // We will pass this handler from parent later, but for now we can stub or just close
               // Actually, we should probably pass a "onCheckIn" prop to Drawer or handle it here if we had the Supabase client
               // For Slice 9, let's props drill or use a hook? 
               // Let's use the onUpdate callback pattern if possible, or direct Supabase call.
               // Since `ActivityDrawer` is presentational-ish (takes `activity` prop), 
               // it's better if `DayVisualizer` handles the logic, but that requires passing props down.
               // To keep it simple for now, we will add `onCheckIn` to props.
               await onCheckIn?.(data);
            }}
          />

        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
