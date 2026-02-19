import type { ActivityRow, DayWithActivities } from '@/types/database';
import type { Activity, DayPlan } from '@/app/types';

/**
 * Maps a Supabase ActivityRow to the UI-facing Activity type.
 * Handles the schema impedence mismatch (e.g. flat columns -> nested objects).
 */
export function mapActivityRowToUI(row: ActivityRow): Activity {
  // ... (keep existing implementation) ...
  // Extract metadata safely
  const meta = row.ai_metadata || {};
  const tags = meta.tags || [];
  const weather = (meta.weather_suitability || []) as Activity['weather_suitability'];

  // Construct time_slot if start/end exist
  let time_slot: Activity['time_slot'] = undefined;
  if (row.start_time && row.end_time) {
    // Slice seconds off HH:MM:SS -> HH:MM
    time_slot = {
      start: row.start_time.slice(0, 5),
      end: row.end_time.slice(0, 5)
    };
  }

  // Construct location object
  const location = {
    lat: row.location_lat || 0,
    lng: row.location_lng || 0,
    address: row.location_address || 'Unknown Location'
  };

  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    type: row.type,
    weather_suitability: weather,
    effort: 'moderate', // Defaulting as it's not in the DB schema explicitly (unless added to ai_metadata?)
    location: location,
    time_slot: time_slot,
    tags: tags,
    votes: row.votes_count,

    // Slice 10: Map Transit Info
    transit_info: row.ai_metadata?.transit_info,

    // Slice 9: Review & Budget
    completed_at: row.completed_at || undefined,
    rating: row.rating || undefined,
    review_text: row.review_text || undefined,
    cost_actual: row.cost_actual || undefined,
    currency: row.currency || undefined,
    photos_url: row.photos_url || undefined,
  };
}

export function mapDayRowToUI(row: DayWithActivities): DayPlan {
  return {
    date: row.date,
    summary: row.summary || '',
    fatigue_score: row.fatigue_score,
    activities: row.activities.map(mapActivityRowToUI),
  };
}
