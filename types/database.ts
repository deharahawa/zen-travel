// =============================================================
// Strict mirror of the Supabase SQL schema provided by user.
// =============================================================

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

// -- Row-level types (what comes back from a SELECT) ----------

export interface TripRow {
  id: string;
  title: string; // Changed from 'name'
  share_uuid: string; // New
  created_at: string;
}

export interface DayRow {
  id: string;
  trip_id: string;
  date: string;
  summary: string | null;
  fatigue_score: number;
  created_at: string;
  // Note: No 'order' column
}

export interface ActivityRow {
  id: string;
  day_id: string;
  title: string;
  description: string | null;
  type: 'anchor' | 'suggestion';
  status: 'pending' | 'confirmed' | 'rejected'; // New
  
  // Context
  start_time: string | null; // HH:MM:SS
  end_time: string | null;   // HH:MM:SS
  location_lat: number | null;
  location_lng: number | null;
  location_address: string | null;
  
  // AI Metadata
  ai_metadata: {
    weather_suitability?: string[];
    tags?: string[];
    transit_info?: {
      mode: 'walking' | 'transit';
      duration_min: number;
      price?: number;
      stations?: string;
    };
  } | null;
  
  // Review & Budget (Slice 9)
  completed_at: string | null;
  rating: number | null;
  review_text: string | null;
  cost_actual: number | null;
  currency: string | null;
  photos_url: string[] | null;
  
  votes_count: number; // Changed from 'votes'
  created_at: string;
}

// -- Insert types (what you send for an INSERT) ---------------

export type TripInsert = Omit<TripRow, 'id' | 'created_at' | 'share_uuid'>;
export type DayInsert = Omit<DayRow, 'id' | 'created_at'>;
export type ActivityInsert = Omit<ActivityRow, 'id' | 'created_at' | 'votes_count' | 'status'>;

// -- Supabase Database type (for createClient<Database>) ------

export interface Database {
  public: {
    Tables: {
      trips: {
        Row: TripRow;
        Insert: TripInsert;
        Update: Partial<TripInsert>;
      };
      days: {
        Row: DayRow;
        Insert: DayInsert;
        Update: Partial<DayInsert>;
      };
      activities: {
        Row: ActivityRow;
        Insert: ActivityInsert;
        Update: Partial<ActivityInsert>;
      };
      wishes: {
        Row: WishRow;
        Insert: WishInsert;
        Update: Partial<WishInsert>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

// -- Nested UI types (what the components consume) ------------

export interface DayWithActivities extends DayRow {
  activities: ActivityRow[];
}

export interface TripWithDays extends TripRow {
  days: DayWithActivities[];
}

// -- Polls & Realtime -----------------------------------------

export interface PollRow {
  id: string;
  trip_id: string;
  question: string;
  status: 'open' | 'closed';
  created_at: string;
}

export interface PollOptionRow {
  id: string;
  poll_id: string;
  text: string;
  vote_count: number;
}

export interface VoteRow {
  id: string;
  poll_id: string;
  option_id: string;
  user_identifier: string;
  created_at: string;
}

export interface PollWithOptions extends PollRow {
  options: PollOptionRow[];
}

// -- Wishes (Slice 7) -----------------------------------------

export interface WishRow {
  id: string;
  trip_id: string;
  content: string;
  type: 'food' | 'activity' | 'chill';
  priority: 'must_do' | 'nice_to_have';
  status: 'pending' | 'scheduled' | 'done';
  location_hint: string | null;
  created_at: string;
}

export type WishInsert = Omit<WishRow, 'id' | 'created_at'>;
