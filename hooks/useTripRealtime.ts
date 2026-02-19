'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { PollRow, PollOptionRow, PollWithOptions } from '@/types/database';

/**
 * Hook to sync trip data in real-time.
 * Currently focuses on the "Active Poll" feature.
 */
export function useTripRealtime(tripId: string | null) {
  const [activePoll, setActivePoll] = useState<PollWithOptions | null>(null);
  const [status, setStatus] = useState<'CONNECTING' | 'SUBSCRIBED' | 'ERROR'>('CONNECTING');

  useEffect(() => {
    if (!tripId) return;

    // 1. Initial Fetch
    const fetchOpenPoll = async () => {
      const { data: poll } = await supabase
        .from('polls')
        .select('*')
        .eq('trip_id', tripId)
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (poll) {
        const { data: options } = await supabase
          .from('poll_options')
          .select('*')
          .eq('poll_id', (poll as any).id);
        
        setActivePoll({ ...(poll as any), options: options || [] } as PollWithOptions);
      }
    };

    fetchOpenPoll();

    // console.log('🔌 Connecting to Realtime...');

    const channel = supabase
      .channel(`trip_sync:${tripId}`)
      .on(
        'system' as any,
        { event: '*' },
        (payload) => {
          // System events
          if (payload.event === 'SUBSCRIBED') setStatus('SUBSCRIBED');
          if (payload.event === 'CHANNEL_ERROR') setStatus('ERROR');
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'polls',
        },
        async (payload) => {
          const newPoll = payload.new as PollRow;
          
          if (newPoll.trip_id !== tripId) return;

          setTimeout(async () => {
             const { data: options } = await supabase
               .from('poll_options')
               .select('*')
               .eq('poll_id', newPoll.id);

             setActivePoll({ ...newPoll, options: options || [] } as PollWithOptions);
          }, 800);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE', // ...
          schema: 'public',
          table: 'poll_options',
        },
        (payload) => {
           const updatedOption = payload.new as PollOptionRow;
           setActivePoll((current) => {
             if (!current || current.id !== updatedOption.poll_id) return current;
             
             const newOptions = current.options.map(opt => 
               opt.id === updatedOption.id ? updatedOption : opt
             );
             return { ...current, options: newOptions };
           });
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setStatus('SUBSCRIBED');
        if (status === 'CHANNEL_ERROR') setStatus('ERROR');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tripId]);

  return { activePoll, status };
}
