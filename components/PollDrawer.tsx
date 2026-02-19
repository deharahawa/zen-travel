'use client';

import { useEffect, useState } from 'react';
import { Drawer } from 'vaul';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Trophy } from 'lucide-react';
import { PollWithOptions } from '@/types/database';
import { submitVote } from '@/app/actions/poll-actions';
import { cn } from '@/lib/utils'; // Assuming you have this helper

interface PollDrawerProps {
  poll: PollWithOptions | null;
  onClose?: () => void; // Optional simple close handler
}

export function PollDrawer({ poll }: PollDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [votedOptionId, setVotedOptionId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string>('');

  // Sync open state with poll existence
  useEffect(() => {
    if (poll) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
      setVotedOptionId(null); // Reset for next poll
    }
  }, [poll]);

  // Generate distinct User ID
  useEffect(() => {
    let id = localStorage.getItem('zen_user_id');
    if (!id) {
      id = Math.random().toString(36).substring(2, 15);
      localStorage.setItem('zen_user_id', id);
    }
    setUserId(id);
  }, []);

  const totalVotes = poll?.options.reduce((acc, opt) => acc + (opt.vote_count || 0), 0) || 0;
  
  // Find winner if total > 0 (for visuals)
  const sortedOptions = [...(poll?.options || [])].sort((a,b) => (b.vote_count||0) - (a.vote_count||0));
  const winnerId = totalVotes > 0 ? sortedOptions[0].id : null;

  const handleVote = async (optionId: string) => {
    if (votedOptionId) return; // Prevent double click locally
    
    setVotedOptionId(optionId);
    
    await submitVote(poll!.id, optionId, userId);
  };

  if (!poll) return null;

  return (
    <Drawer.Root open={isOpen} onOpenChange={setIsOpen} modal={false}>
      <Drawer.Portal>
        {/* We use a custom overlay transparent so users can still see the app, 
            but maybe standard overlay is better for focus? Let's use standard focus. */}
        <Drawer.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" />
        <Drawer.Content className="bg-slate-900 border-t border-zen-rose/20 flex flex-col rounded-t-[32px] mt-24 fixed bottom-0 left-0 right-0 max-h-[85vh] z-50 focus:outline-none shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
          
          <div className="mx-auto w-16 h-1.5 flex-shrink-0 rounded-full bg-slate-700 mt-4 mb-6" />
          
          <div className="p-6 pb-10 space-y-6">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold tracking-[0.2em] text-zen-rose uppercase animate-pulse">
                Group Poll
              </span>
              <h2 className="text-2xl font-bold text-white leading-tight">
                {poll.question}
              </h2>
            </div>

            <div className="space-y-3">
              {poll.options.map((option) => {
                const isWinner = winnerId === option.id && totalVotes > 0;
                const percent = totalVotes > 0 ? ((option.vote_count || 0) / totalVotes) * 100 : 0;
                
                return (
                  <button
                    key={option.id}
                    onClick={() => handleVote(option.id)}
                    disabled={!!votedOptionId}
                    className={cn(
                      "relative w-full text-left p-4 rounded-xl border transition-all overflow-hidden group",
                      votedOptionId === option.id 
                        ? "border-zen-rose bg-zen-rose/10 ring-1 ring-zen-rose" 
                        : "border-white/10 bg-slate-800/50 hover:bg-slate-800",
                      isWinner && !votedOptionId && "border-yellow-500/50"
                    )}
                  >
                    {/* Progress Bar Background */}
                    <div 
                      className={cn(
                        "absolute top-0 bottom-0 left-0 transition-all duration-700 ease-out opacity-20",
                        isWinner ? "bg-gradient-to-r from-yellow-500 to-amber-600" : "bg-slate-600",
                        votedOptionId === option.id && "bg-zen-rose"
                      )}
                      style={{ width: `${percent}%` }}
                    />
                    
                    <div className="relative z-10 flex items-center justify-between">
                      <span className={cn(
                        "font-medium transition-colors",
                         votedOptionId === option.id ? "text-zen-rose" : "text-slate-200"
                      )}>
                        {option.text}
                      </span>
                      
                      <div className="flex items-center gap-3">
                         {isWinner && (
                            <Trophy className="w-4 h-4 text-yellow-500 animate-bounce" />
                         )}
                         {votedOptionId === option.id && (
                            <Check className="w-4 h-4 text-zen-rose" />
                         )}
                         <span className="text-sm font-bold text-slate-400">
                           {option.vote_count || 0}
                         </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="text-center">
               <p className="text-xs text-slate-500">
                 {totalVotes} total votes
               </p>
            </div>
          </div>

        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
