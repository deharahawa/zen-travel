'use server';

import { supabase } from '@/lib/supabase';
import { WishInsert, WishRow } from '@/types/database';
import { revalidatePath } from 'next/cache';

/**
 * Adds a new wish to the trip.
 */
export async function saveWish(tripId: string, content: string, type: 'food' | 'activity' | 'chill' = 'activity', priority: 'must_do' | 'nice_to_have' = 'nice_to_have') {
  if (!content.trim()) return { error: 'Conteúdo é obrigatório' };

  const wish: WishInsert = {
    trip_id: tripId,
    content: content.trim(),
    type,
    priority,
    status: 'pending',
    location_hint: null,
  };

  // @ts-expect-error - Supabase types mismatch workarround
  const { error } = await supabase.from('wishes').insert(wish);

  if (error) {
    console.error('Error saving wish:', error);
    return { error: 'Falha ao salvar desejo' };
  }

  revalidatePath('/');
  return { success: true };
}

/**
 * Fetches all pending wishes for a trip.
 */
export async function getPendingWishes(tripId: string): Promise<{ data?: WishRow[], error?: string }> {
  const { data, error } = await supabase
    .from('wishes')
    .select('*')
    .eq('trip_id', tripId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching wishes:', error);
    return { error: 'Falha ao buscar desejos' };
  }

  return { data: (data as unknown as WishRow[]) || [] };
}

/**
 * Deletes a wish (or marks as done/rejected depending on logic, but delete for now is fine for "Remove").
 */
export async function deleteWish(wishId: string) {
  const { error } = await supabase.from('wishes').delete().eq('id', wishId);
  
  if (error) return { error: 'Falha ao deletar' };
  
  revalidatePath('/');
  return { success: true };
}

// Added for Slice 7
export async function updateWishStatus(wishId: string, status: 'pending' | 'scheduled' | 'done') {
  const { error } = await supabase
    .from('wishes')
    // @ts-expect-error - Supabase types mismatch workarround
    .update({ status })
    .eq('id', wishId);

  if (error) return { error: 'Failed update' };
  return { success: true };
}
