'use server';

import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';
import { TripInsert, DayInsert, ActivityInsert } from '@/types/database';

interface ImportResult {
  success: boolean;
  message: string;
  tripId?: string;
  errors?: string[];
}

export async function importTrip(jsonString: string, targetTripId?: string): Promise<ImportResult> {
  console.log(`📦 [importTrip] Starting import... Target: ${targetTripId || 'NEW'}`);

  try {
    const data = JSON.parse(jsonString);

    // Basic Validation
    if ((!targetTripId && !data.title) || !Array.isArray(data.days)) {
      throw new Error('Invalid JSON: Must have "days" array. "title" is required for new trips.');
    }

    let tripId = targetTripId;
    let tripTitle = data.title;

    // 1. Get or Create Trip
    if (tripId) {
      // Verify existence
      const { data: existing, error: findError } = await supabase
        .from('trips')
        .select('id, title')
        .eq('id', tripId)
        .single();
      
      const trip = existing as { id: string; title: string } | null;

      if (findError || !trip) throw new Error(`Target Trip ID ${tripId} not found.`);
      console.log(`  🔄 Syncing to existing Trip: ${trip.title}`);
      tripTitle = trip.title;
    } else {
      // Create new
      const tripInsert: TripInsert = { title: data.title };
      const { data: newTrip, error: createError } = await supabase
        .from('trips')
        // @ts-ignore
        .insert(tripInsert)
        .select()
        .single();
      
      const trip = newTrip as { id: string; title: string } | null;

      if (createError || !trip) throw new Error(`Trip Insert Failed: ${createError?.message}`);
      tripId = trip.id;
      console.log(`  ✅ Created New Trip: ${trip.title}`);
    }

    // 2. Process Days
    const errors: string[] = [];

    for (const dayData of data.days) {
      if (!dayData.date) {
        errors.push(`Day missing "date". Skipping.`);
        continue;
      }

      // Check if Day exists
      const { data: existingDay } = await supabase
        .from('days')
        .select('id')
        .eq('trip_id', tripId)
        .eq('date', dayData.date)
        .single();

      let dayId = (existingDay as any)?.id;

      if (dayId) {
        // UPDATE existing day
        console.log(`  🔄 Updating Day: ${dayData.date}`);
        const { error: updateError } = await supabase
          .from('days')
          // @ts-ignore
          .update({
            summary: dayData.summary || null,
            fatigue_score: dayData.fatigue_score || 0
          })
          .eq('id', dayId);

        if (updateError) errors.push(`Day Update Failed (${dayData.date}): ${updateError.message}`);

        // DELETE existing activities (Sync Strategy: Replace)
        await supabase.from('activities').delete().eq('day_id', dayId);

      } else {
        // INSERT new day
        console.log(`  📅 Creating Day: ${dayData.date}`);
        const newDayInsert: DayInsert = {
            trip_id: tripId,
            date: dayData.date,
            summary: dayData.summary || null,
            fatigue_score: dayData.fatigue_score || 0,
        };
        
        const { data: newDay, error: insertError } = await supabase
          .from('days')
          // @ts-ignore
          .insert(newDayInsert)
          .select()
          .single();

        if (insertError) {
          errors.push(`Day Insert Failed (${dayData.date}): ${insertError.message}`);
          continue;
        }
        dayId = (newDay as any).id;
      }

      // 3. Process Activities (Bulk Insert)
      if (Array.isArray(dayData.activities) && dayData.activities.length > 0) {
        const activitiesInsert = dayData.activities.map((act: any) => ({
            day_id: dayId,
            title: act.title,
            description: act.description || null,
            type: act.type || 'suggestion',
            start_time: act.start_time || null,
            end_time: act.end_time || null,
            location_lat: act.location_lat || null,
            location_lng: act.location_lng || null,
            location_address: act.location_address || null,
            ai_metadata: act.ai_metadata || null,
        } as ActivityInsert));

        const { error: actError } = await supabase
            .from('activities')
            // @ts-ignore
            .insert(activitiesInsert);

        if (actError) {
            errors.push(`Activities Insert Failed for ${dayData.date}: ${actError.message}`);
        } else {
            console.log(`    ✨ Added ${activitiesInsert.length} activities to ${dayData.date}`);
        }
      }
    }

    revalidatePath('/');
    
    return {
      success: errors.length === 0,
      message: errors.length > 0 ? `Completed with ${errors.length} errors.` : `Successfully synced to "${tripTitle}"`,
      tripId: tripId,
      errors: errors.length > 0 ? errors : undefined
    };

  } catch (error) {
    console.error('❌ [importTrip] Critical Error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error during import.'
    };
  }
}
