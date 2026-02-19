'use server';

import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from '@/lib/supabase';
// import { getPendingWishes, updateWishStatus } from './wish-actions'; 
import { ActivityInsert } from '@/types/database';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || '');

interface PlanParams {
  tripId: string;
  fatigueLevel: number;
  wakeUpTime: number;
  weather: string;
}

export async function planNextDay({ tripId, fatigueLevel, wakeUpTime, weather, surpriseMe = false }: PlanParams & { surpriseMe?: boolean }) {
  if (!process.env.GEMINI_API_KEY) return { error: 'Missing API Key' };

  try {
    // 1. Get Pending Wishes (skip if Surprise Me)
    let wishList = 'None';
    
    if (!surpriseMe) {
        const { data: wishes } = await supabase
        .from('wishes')
        .select('*')
        .eq('trip_id', tripId)
        .eq('status', 'pending');
        
        const wishRows = wishes as unknown as import('@/types/database').WishRow[];
        wishList = wishRows?.map(w => `- ${w.content} (${w.priority}) [${w.type}]`).join('\n') || 'None';
    }

    // 2. Build Prompt
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
      Act as an expert "Night Concierge" travel planner.
      Plan a 3-activity itinerary for TOMORROW starting at ${wakeUpTime}:00 AM.
      
      CONTEXT:
      - Location: Tokyo (assume current trip location)
      - Fatigue Level: ${fatigueLevel}% (0=Dead, 100=Fresh).
      - Weather: ${weather}.
      - User Wishes:
      ${wishList}
      - Mode: ${surpriseMe ? 'SURPRISE ME (Ignore wishes, find hidden gems)' : 'Standard'}

      RULES:
      1. If Fatigue < 30, ignore high-energy wishes (walking, hiking). Suggest easy chill spots (cafes, onsens, movies).
      2. If Weather is 'rainy', prefer indoor spots.
      3. CRITICAL: Translate generic wishes into SPECIFIC, highly-rated venues in Tokyo.
         - Example: "Coffee" -> "Fuglen Tokyo" or "Koffee Mameya".
         - Example: "Park" -> "Shinjuku Gyoen" or "Yoyogi".
         - Example: "Shopping" -> "Cat Street" or "Daikanyama T-Site".
      4. If "Surprise Me" is ON, ignore the wish list (unless it's empty anyway) and curate a unique "Local's Secret" itinerary based ONLY on the Vibe (Fatigue).
      5. Generate exactly 3 activities: Morning, Afternoon, Evening.
      6. ESTIMATE TRANSIT for each activity from the previous one (or from 'Tokyo Station' for the first one).
         - Price in JPY (approx).
         - Stations (e.g. 'Shinjuku -> Harajuku').

      OUTPUT JSON ARRAY:
      [
        {
          "title": "String (Specific Venue Name)",
          "description": "String (Why this fits the vibe)",
          "location_address": "String (Area/Neighborhood)",
          "ai_metadata": { 
            "tags": ["String"],
            "transit_info": {
              "mode": "walking" | "transit",
              "duration_min": Number,
              "price": Number, 
              "stations": "String"
            }
          }
        }
      ]
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    
    // Clean JSON
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const plan = JSON.parse(cleaned);

    if (!Array.isArray(plan)) throw new Error('Invalid AI response');

    interface AIActivity {
      title: string;
      description: string;
      location_address: string;
      ai_metadata: any; // Keeping this loose as it mirrors our DB JSON
    }

    // 3. Map to ActivityInsert
    const activities: ActivityInsert[] = plan.map((item: AIActivity) => ({
      // day_id will be assigned by the UI/Server Action saving logic
      day_id: '', 
      title: item.title,
      description: item.description,
      type: 'suggestion',
      location_address: item.location_address,
      ai_metadata: item.ai_metadata, // Now contains transit_info
      start_time: null,
      end_time: null,
      location_lat: null,
      location_lng: null,
      
      // Slice 9 Defaults
      completed_at: null,
      rating: null,
      review_text: null,
      cost_actual: null,
      currency: null,
      photos_url: null,
      
      votes_count: 0,
      status: 'pending',
    }));

    return { success: true, data: activities };

  } catch (e) {
    console.error('Concierge Error:', e);
    return { error: 'Failed to generate plan: ' + (e instanceof Error ? e.message : 'Unknown') };
  }
}
