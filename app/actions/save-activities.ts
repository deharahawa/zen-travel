'use server';

import { supabase } from '@/lib/supabase';
import { ActivityInsert } from '@/types/database';
import { revalidatePath } from 'next/cache';

export async function saveActivities(activities: ActivityInsert[]) {
  console.log(`💾 [saveActivities] Saving ${activities.length} activities...`);

  if (!activities.length) {
    return { success: false, error: 'Nenhuma atividade para salvar.' };
  }

  // Validate day_id for all
  const isValid = activities.every(a => a.day_id && !a.day_id.startsWith('mock-'));
  if (!isValid) {
    return { success: false, error: 'Erro: Não é possível salvar em modo de demonstração. (Dia Inválido)' };
  }

  try {
    const { error } = await supabase
      .from('activities')
      // @ts-expect-error - Supabase types mismatch for bulk insert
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
      error: error instanceof Error ? error.message : 'Erro desconhecido ao salvar' 
    };
  }
}
