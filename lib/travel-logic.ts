
import { Activity } from '@/app/types';

export function calculateDayStats(activities: Activity[]) {
  let stamina = 100;

  // Constants
  const COSTS = {
    transit: 5,
    walking: 10,
    sightseeing: 5,
    shopping: 8
  };

  const RESTORES = {
    rest: 15,
    food: 10,
    cafe: 5
  };

  activities.forEach(activity => {
    const rawTags = (activity.tags || []).map(t => t.toLowerCase());
    
    // Check tags for logic
    if (rawTags.some(t => ['walk', 'hike', 'stroll'].includes(t))) {
      stamina -= COSTS.walking;
    } else if (rawTags.some(t => ['transit', 'train', 'subway'].includes(t))) {
      stamina -= COSTS.transit;
    } else if (rawTags.some(t => ['shopping', 'fashion'].includes(t))) {
      stamina -= COSTS.shopping;
    } else if (rawTags.some(t => ['rest', 'hotel', 'spa', 'relax'].includes(t))) {
      stamina += RESTORES.rest;
    } else if (rawTags.some(t => ['food', 'lunch', 'dinner', 'cafe', 'coffee'].includes(t))) {
      stamina += RESTORES.food;
    } else {
      // Default small drain for activity
      stamina -= 2;
    }
  });

  // Clamp 0-100
  return Math.max(0, Math.min(100, stamina));
}

export function getStaminaColor(score: number): string {
  if (score > 70) return "from-emerald-400 to-teal-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]"; // Fresh
  if (score > 30) return "from-purple-400 to-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.4)]"; // Flow
  return "from-orange-500 to-red-500 shadow-[0_0_15px_rgba(249,115,22,0.4)]"; // Tired
}


export function formatTagName(tag: string): string {
  // "TraditionalCraft" -> "Traditional Craft"
  // "hidden_gem" -> "hidden gem"
  return tag
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .trim();
}

/**
 * Calculates the Haversine distance between two points in km.
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

export type TravelMode = 'walking' | 'transit';

// ... imports

interface TravelEstimate {
  mode: TravelMode;
  durationMin: number;
  distanceKm: number;
  price?: number;
  stations?: string;
}

/**
 * Estimates travel mode and duration based on distance.
 * < 1.5km -> Walk
 * > 1.5km -> Transit
 */
export function estimateTravel(lat1: number, lon1: number, lat2: number, lon2: number): TravelEstimate {
  const dist = calculateDistance(lat1, lon1, lat2, lon2);
  
  // Walking speed: ~80m/min -> 1km = 12.5 min
  const walkingSpeedKmPerMin = 0.08; 
  
  if (dist < 1.5) {
    return {
      mode: 'walking',
      durationMin: Math.ceil(dist / walkingSpeedKmPerMin),
      distanceKm: dist
    };
  } else {
    // Transit heuristic: 
    // Base 5 min wait + 2 min per km (very rough train speed average including stops)
    return {
      mode: 'transit',
      durationMin: 10 + Math.ceil(dist * 2), 
      distanceKm: dist
    };
  }
}
