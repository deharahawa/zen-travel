'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity } from '@/app/types';
import { ActivityCard } from './ActivityCard';

interface DayVisualizerProps {
  initialActivities: Activity[];
  onUpdate?: (activities: Activity[]) => void;
}

import { supabase } from '@/lib/supabase';
import { ReviewData } from './ReviewModal';
import { TransitCard } from './TransitCard';
import { ActivityDrawer } from './ActivityDrawer';
import { useMemo } from 'react';

export function DayVisualizer({ initialActivities, onUpdate }: DayVisualizerProps) {
  const [activities, setActivities] = useState(initialActivities);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  const dayStatus = useMemo(() => {
    const completed = activities.filter(a => a.completed_at);
    const totalSpent = completed.reduce((sum, a) => sum + (a.cost_actual || 0), 0);
    const avgRating = completed.length > 0 
      ? (completed.reduce((sum, a) => sum + (a.rating || 0), 0) / completed.length).toFixed(1)
      : null;
    return { totalSpent, avgRating, count: completed.length };
  }, [activities]);

  const removeActivity = (id: string) => {
    const newActivities = activities.filter((a) => a.id !== id);
    setActivities(newActivities);
    onUpdate?.(newActivities);
  };

  const handleCheckIn = async (data: ReviewData) => {
    if (!selectedActivity) return;

    let photoUrl = null;

    // 1. Upload Photo if present
    if (data.photo) {
      const fileName = `${selectedActivity.id}_${Date.now()}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('activity_photos')
        .upload(fileName, data.photo);
      
      if (uploadError) {
        console.error('Photo upload failed:', uploadError);
      } else if (uploadData) {
        // Construct public URL
        const { data: urlData } = supabase.storage
          .from('activity_photos')
          .getPublicUrl(fileName);
        photoUrl = urlData.publicUrl;
      }
    }

    // 2. Optimistic Update
    const updatedActivity = {
      ...selectedActivity,
      completed_at: new Date().toISOString(),
      rating: data.rating,
      cost_actual: data.cost,
      review_text: data.notes,
      photos_url: photoUrl ? [photoUrl] : undefined,
    };

    const newActivities = activities.map(a => 
      a.id === selectedActivity.id ? updatedActivity : a
    );
    setActivities(newActivities);
    // Also update the selected activity so the drawer sees the change immediately
    setSelectedActivity(updatedActivity); 

    // 3. Persist to DB
    const { error } = await (supabase
      .from('activities') as any)
      .update({
        completed_at: new Date().toISOString(),
        rating: data.rating,
        cost_actual: data.cost,
        review_text: data.notes,
        photos_url: photoUrl ? [photoUrl] : undefined,
      })
      .eq('id', selectedActivity.id);
    
    if (error) {
      console.error('Check-in failed:', error);
      // Revert? For now just log.
    }
  };

  return (
    <div className="relative pb-32">
      <ActivityDrawer 
        activity={selectedActivity} 
        isOpen={!!selectedActivity} 
        onClose={() => setSelectedActivity(null)} 
        onCheckIn={handleCheckIn}
      />

      <AnimatePresence mode='popLayout'>

        {activities.map((activity, index) => (
          <div key={activity.id}>
             <motion.div
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 200, transition: { duration: 0.3 } }}
              transition={{ duration: 0.4 }}
            >
              <ActivityCard 
                 activity={activity} 
                 isLast={index === activities.length - 1}
                 onBump={removeActivity}
                 onDismiss={removeActivity}
                 onClick={() => setSelectedActivity(activity)}
              />
            </motion.div>
            
            {/* Slice 10: Transit Connector */}
            {index < activities.length - 1 && (
               <TransitCard from={activity} to={activities[index + 1]} />
            )}
          </div>
        ))}
      </AnimatePresence>
      
      {activities.length === 0 && (
        <div className="text-center py-20 text-slate-500 italic">
            <p>Your day is open.</p>
        </div>
      )}

      {/* Slice 9: Daily Summary Footer */}
      {dayStatus.count > 0 && (
        <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="mt-8 mx-4 p-4 rounded-3xl bg-slate-900/80 border border-white/5 backdrop-blur-xl flex items-center justify-between"
        >
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-zen-rose/10 flex items-center justify-center text-zen-rose">
               <span className="text-lg font-serif italic">¥</span>
             </div>
             <div>
               <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Total Spent</div>
               <div className="text-xl font-bold text-white font-mono">¥{dayStatus.totalSpent.toLocaleString()}</div>
             </div>
           </div>
           
           {dayStatus.avgRating && (
             <div className="text-right">
               <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Day Vibe</div>
               <div className="text-xl font-bold text-amber-400 flex items-center gap-1 justify-end">
                 {dayStatus.avgRating} <span className="text-sm">★</span>
               </div>
             </div>
           )}
        </motion.div>
      )}
    </div>
  );
}
