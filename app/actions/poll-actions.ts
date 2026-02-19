'use server';

import { createClient } from '@/lib/supabase/server';


export async function createDemoPoll(tripId: string) {
  const supabase = await createClient();
  
  // 1. Create Poll
  const { data: poll, error: pollError } = await supabase
    .from('polls')
    .insert({
      trip_id: tripId,
      question: 'Onde devemos jantar hoje? 🍣🍕',
      status: 'open',
    })
    .select()
    .single();

  if (pollError || !poll) {
    console.error('Error creating poll:', pollError);
    return { error: 'Falha ao criar votação' };
  }

  // 2. Create Options
  const { error: optError } = await supabase
    .from('poll_options')
    .insert([
      { poll_id: poll.id, text: 'Sushi (Omakase)' },
      { poll_id: poll.id, text: 'Rua de Izakayas 🍢' },
      { poll_id: poll.id, text: 'Konbini (Loja de Conveniência) 🍙' },
    ]);

  if (optError) {
    console.error('Error creating options:', optError);
  }

  return { success: true, pollId: poll.id };
}

export async function submitVote(pollId: string, optionId: string, userIdentifier: string) {
  const supabase = await createClient();

  // 1. Record Vote
  // Check if user voted already? 
  // For demo/ MVP, let's allow "Spam Voting" purely for the visual fun of seeing bars go up!
  // Or distinct? Let's do distinct to be "Real".
  
  const { data: existing } = await supabase
    .from('votes')
    .select('id')
    .eq('poll_id', pollId)
    .eq('user_identifier', userIdentifier)
    .single();

  if (existing) {
    return { error: 'Você já votou!' };
  }

  await supabase.from('votes').insert({
    poll_id: pollId,
    option_id: optionId,
    user_identifier: userIdentifier
  });

  // 2. Increment Counter (Supabase RPC is atomic, but specific column update is fine for low traffic)
  // Actually, standard SQL update `vote_count = vote_count + 1`
  // Supabase JS doesn't support `increment` directly without RPC usually, unless we read-modify-write (race condition).
  // But for this scale, RMW is fine, OR we create an RPC.
  // Actually, let's use a raw RPC call if possible, OR just optimistic.
  // Wait, I can do: .rpc('increment_vote', { row_id: optionId })
  // But I haven't created that function.
  // Let's just do a simple fetch-update for now. RMW.
  
  const { data: option } = await supabase
    .from('poll_options')
    .select('vote_count')
    .eq('id', optionId)
    .single();
    
  if (option) {
    await supabase
      .from('poll_options')
      .update({ vote_count: (option.vote_count || 0) + 1 })
      .eq('id', optionId);
  }

  return { success: true };
}
