'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { TripRow, DayRow, ActivityRow, DayWithActivities } from '@/types/database';

interface UseTripDataResult {
  trip: TripRow | null;
  days: DayWithActivities[];
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

/**
 * Fetches a Trip with all its Days and Activities, nested and sorted.
 */
export function useTripData(tripId: string | null): UseTripDataResult {
  const [trip, setTrip] = useState<TripRow | null>(null);
  const [days, setDays] = useState<DayWithActivities[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refresh = () => setRefreshTrigger((prev) => prev + 1);

  useEffect(() => {
    if (!tripId) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchTrip() {
      setIsLoading(true);
      setError(null);

      try {
        // 1. Fetch the trip
        const { data: tripData, error: tripErr } = await supabase
          .from('trips')
          .select('*')
          .eq('id', tripId!)
          .single();

        if (tripErr) throw new Error(`Trip: ${tripErr.message}`);
        if (cancelled) return;

        // 2. Fetch all days for this trip
        // Schema has no 'order' column, so we sort by 'date'
        const { data: daysData, error: daysErr } = await supabase
          .from('days')
          .select('*')
          .eq('trip_id', tripId!)
          .order('date', { ascending: true });

        if (daysErr) throw new Error(`Days: ${daysErr.message}`);
        if (cancelled) return;

        const dayIds = (daysData as DayRow[]).map((d) => d.id);

        if (dayIds.length === 0) {
           setTrip(tripData as TripRow);
           setDays([]);
           setIsLoading(false);
           return;
        }

        // 3. Fetch all activities for these days (single query)
        // No 'order' column on activities either in user schema, relying on start_time or creation
        const { data: activitiesData, error: actErr } = await supabase
          .from('activities')
          .select('*')
          .in('day_id', dayIds);

        if (actErr) throw new Error(`Activities: ${actErr.message}`);
        if (cancelled) return;

        // 4. Nest activities under their day + sort
        const activitiesByDay = new Map<string, ActivityRow[]>();
        for (const act of activitiesData as ActivityRow[]) {
          const existing = activitiesByDay.get(act.day_id) || [];
          existing.push(act);
          activitiesByDay.set(act.day_id, existing);
        }

        const nestedDays: DayWithActivities[] = (daysData as DayRow[]).map((day) => {
          const rawActivities = activitiesByDay.get(day.id) || [];

          // Sort: anchors first (by start_time), then suggestions
          const anchors = rawActivities
            .filter((a) => a.type === 'anchor')
            .sort((a, b) => {
              const aTime = a.start_time || '';
              const bTime = b.start_time || '';
              return aTime.localeCompare(bTime);
            });

          const suggestions = rawActivities
            .filter((a) => a.type === 'suggestion')
            // Suggestions don't have explicit order column in this schema, 
            // so we might just keep them as returned or sort by ID/created_at
            .sort((a, b) => a.created_at.localeCompare(b.created_at));

          return {
            ...day,
            activities: [...anchors, ...suggestions],
          };
        });

        setTrip(tripData as TripRow);
        setDays(nestedDays);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchTrip();

    return () => {
      cancelled = true;
    };
  }, [tripId, refreshTrigger]);

  return { trip, days, isLoading, error, refresh };
}
