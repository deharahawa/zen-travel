export type WeatherCondition = 'sunny' | 'cloudy' | 'rain_light' | 'rain_heavy' | 'snow';
export type EffortLevel = 'chill' | 'moderate' | 'intense'; // Tracks fatigue (steps/hills)

export interface Activity {
  id: string;
  title: string;
  description: string; // "Why this place matches your vibe now"
  type: 'anchor' | 'suggestion'; // Anchor = Fixed (reservation), Suggestion = AI proposed
  
  // Context Data
  weather_suitability: ('indoor' | 'outdoor' | 'covered_outdoor')[];
  effort: EffortLevel;
  
  // Logistics
  location: { lat: number; lng: number; address: string };
  time_slot?: { start: string; end: string }; // Optional for suggestions
  
  // Meta
  tags: string[]; // ["coffee", "quiet", "view"]
  votes?: number; // For group decision

  // Review & Budget (Slice 9)
  completed_at?: string;
  rating?: number;
  review_text?: string;
  cost_actual?: number;
  currency?: string;
  photos_url?: string[];
  
  // Slice 10: Transit Info
  transit_info?: {
    mode: 'walking' | 'transit';
    duration_min: number;
    price?: number;
    stations?: string;
  };
}

export interface DayPlan {
  date: string;
  summary: string; // AI generated summary
  fatigue_score: number; // 0-100. If > 80, next day suggestions become "chill".
  activities: Activity[];
}
