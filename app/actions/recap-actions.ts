'use server';

import { supabase } from '@/lib/supabase';
import { ActivityRow } from '@/types/database';

export interface TripRecapStats {
  totalCost: number;
  topRatedActivity: {
    title: string;
    rating: number;
    photoUrl?: string;
  } | null;
  totalTransitMin: number;
  totalActivities: number;
  daysCount: number;
}

export async function getTripRecap(tripId: string): Promise<TripRecapStats | null> {
  // 1. Fetch all days for the trip
  const { data: days, error: daysError } = await (supabase
    .from('days') as any) // Supabase types sometimes struggle with exact matches, but we can cast the result
    .select('id')
    .eq('trip_id', tripId);

  if (daysError || !days || days.length === 0) return null;

  const dayIds = (days as { id: string }[]).map(d => d.id);

  // 2. Fetch all activities for these days
  const { data: activities, error: actError } = await (supabase
    .from('activities') as any)
    .select('*')
    .in('day_id', dayIds);

  if (actError || !activities) return null;

  const rows = activities as ActivityRow[];

  // 3. Aggregate Stats
  let totalCost = 0;
  let totalTransit = 0;
  let maxRating = 0;
  let topActivity: ActivityRow | null = null;
  let completedCount = 0;

  rows.forEach(act => {
    // Cost
    if (act.cost_actual) {
      totalCost += act.cost_actual;
    }

    // Transit Duration (from AI metadata or heuristic if we stored it? 
    // We didn't explicitly store "duration" in a column, only in ai_metadata logic or client calc.
    // However, for Slice 10 we added `transit_info` to `ai_metadata`.
    // Let's try to extract it from `ai_metadata`.
    if (act.ai_metadata?.transit_info?.duration_min) {
        totalTransit += act.ai_metadata.transit_info.duration_min;
    } else {
        // Fallback: If we don't have stored transit info (manual activities), we might miss this.
        // It's acceptable for now to only count AI-planned transit.
    }

    // Top Rated
    if (act.rating) {
        completedCount++;
        if (act.rating > maxRating) {
            maxRating = act.rating;
            topActivity = act;
        }
    }
  });

  return {
    totalCost,
    topRatedActivity: topActivity ? {
        title: (topActivity as ActivityRow).title,
        rating: (topActivity as ActivityRow).rating || 0,
        photoUrl: (topActivity as ActivityRow).photos_url?.[0]
    } : null,
    totalTransitMin: totalTransit,
    totalActivities: completedCount,
    daysCount: days.length
  };
}
