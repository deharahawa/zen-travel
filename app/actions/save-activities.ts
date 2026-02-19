'use server';

import { supabase } from '@/lib/supabase';
import { ActivityInsert } from '@/types/database';
import { revalidatePath } from 'next/cache';

export async function saveActivities(activities: ActivityInsert[]) {
  console.log(`💾 [saveActivities] Saving ${activities.length} activities...`);

  if (!activities.length) {
    return { success: false, error: 'No activities to save.' };
  }

  // Validate day_id for all
  const isValid = activities.every(a => a.day_id);
  if (!isValid) {
    return { success: false, error: 'Missing day_id in some activities.' };
  }

  try {
    const { error } = await supabase
      .from('activities')
      // @ts-ignore
      .insert(activities);

    if (error) {
      console.error('❌ [saveActivities] DB Error:', error);
      throw new Error(error.message);
    }

    console.log('✅ [saveActivities] Success!');
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error saving activities' 
    };
  }
}
