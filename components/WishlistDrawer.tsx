import { useState, useEffect, useCallback } from 'react';
import { Drawer } from 'vaul';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import { saveWish, getPendingWishes, deleteWish } from '@/app/actions/wish-actions';
import { WishRow } from '@/types/database';
import { cn } from '@/lib/utils';

export function WishlistDrawer({ tripId, isOpen, onOpenChange }: { tripId: string, isOpen: boolean, onOpenChange: (open: boolean) => void }) {
  const [wishes, setWishes] = useState<WishRow[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [priority, setPriority] = useState<'must_do' | 'nice_to_have'>('nice_to_have');
  const [type, setType] = useState<'food' | 'activity' | 'chill'>('activity');
  const [loading, setLoading] = useState(false);

  const loadWishes = useCallback(async () => {
    const res = await getPendingWishes(tripId);
    if (res.data) setWishes(res.data);
  }, [tripId]);

  useEffect(() => {
    if (isOpen) {
      loadWishes();
    }
  }, [isOpen, loadWishes]);

  const handleAdd = async () => {
    if (!inputValue.trim()) return;
    setLoading(true);

    // Optimistic UI
    const tempId = Math.random().toString();
    const newWish: WishRow = {
      id: tempId,
      trip_id: tripId,
      content: inputValue,
      type,
      priority,
      status: 'pending',
      location_hint: null,
      created_at: new Date().toISOString(),
    };
    setWishes([newWish, ...wishes]);
    setInputValue('');

    const res = await saveWish(tripId, newWish.content, type, priority);
    if (res.error) {
       // Revert on error
       setWishes(wishes.filter(w => w.id !== tempId));
       alert('Failed to save wish');
    } else {
       // Reload real data to get ID
       loadWishes(); 
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    // Optimistic delete
    setWishes(wishes.filter(w => w.id !== id));
    await deleteWish(id);
  };

  return (
    <Drawer.Root open={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" />
        <Drawer.Content className="bg-slate-900 border-t border-purple-500/20 flex flex-col rounded-t-[32px] mt-24 fixed bottom-0 left-0 right-0 h-[85vh] z-50 focus:outline-none shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
          
          <div className="mx-auto w-16 h-1.5 flex-shrink-0 rounded-full bg-slate-700 mt-4 mb-6" />
                    <div className="p-6 flex-1 flex flex-col min-h-0">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
               <Sparkles className="w-6 h-6 text-purple-400" />
               Lista de Desejos
            </h2>

            {/* Input Form */}
            <div className="space-y-4 mb-8">
              <div className="flex gap-2">
                 <input 
                   type="text" 
                   value={inputValue}
                   onChange={(e) => setInputValue(e.target.value)}
                   placeholder="Quero comer Ramen..." 
                   className="flex-1 bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                   onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                 />
                 <button 
                   onClick={handleAdd}
                   disabled={loading || !inputValue.trim()}
                   className="bg-purple-600 hover:bg-purple-500 text-white p-3 rounded-xl transition-colors disabled:opacity-50"
                 >
                   <Plus className="w-6 h-6" />
                 </button>
              </div>

              {/* Toggles */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                 <Toggle 
                   label="Imperdível" 
                   active={priority === 'must_do'} 
                   onClick={() => setPriority(priority === 'must_do' ? 'nice_to_have' : 'must_do')}
                   color="bg-red-500"
                 />
                 <div className="w-px bg-white/10 mx-2" />
                 <Toggle 
                   label="Comida" 
                   active={type === 'food'} 
                   onClick={() => setType('food')} 
                   color="bg-orange-500"
                 />
                 <Toggle 
                   label="Atividade" 
                   active={type === 'activity'} 
                   onClick={() => setType('activity')} 
                   color="bg-blue-500"
                 />
                 <Toggle 
                   label="Relaxar" 
                   active={type === 'chill'} 
                   onClick={() => setType('chill')} 
                   color="bg-teal-500"
                 />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto space-y-3 pb-8">
               <AnimatePresence initial={false}>
                 {wishes.length === 0 ? (
                   <div className="text-center text-slate-500 py-10 flex flex-col items-center gap-3 opacity-50">
                      <Sparkles className="w-12 h-12" />
                      <p>Desejos ajudam a IA a planejar.<br/>Adicione ideias soltas aqui!</p>
                   </div>
                 ) : (
                   wishes.map((wish) => (
                     <motion.div
                       key={wish.id}
                       initial={{ opacity: 0, y: 10 }}
                       animate={{ opacity: 1, y: 0 }}
                       exit={{ opacity: 0, height: 0 }}
                       className="group flex items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-white/5 hover:bg-slate-800/50 transition-colors"
                     >
                       <div className="flex items-center gap-3">
                         <div className={cn(
                           "w-2 h-2 rounded-full",
                           wish.type === 'food' ? "bg-orange-500" : wish.type === 'chill' ? "bg-teal-500" : "bg-blue-500"
                         )} />
                         <div>
                            <p className="text-slate-200 font-medium">{wish.content}</p>
                            {wish.priority === 'must_do' && (
                               <span className="text-[10px] uppercase font-bold text-red-400 tracking-wider">Imperdível</span>
                            )}
                         </div>
                       </div>
                       
                       <button 
                         onClick={() => handleDelete(wish.id)}
                         className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-2"
                       >
                         <Trash2 className="w-4 h-4" />
                       </button>
                     </motion.div>
                   ))
                 )}
               </AnimatePresence>
            </div>

          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function Toggle({ label, active, onClick, color }: { label: string, active: boolean, onClick: () => void, color: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap",
        active 
          ? `${color} border-transparent text-white shadow-lg` 
          : "bg-transparent border-slate-700 text-slate-400 hover:border-slate-500"
      )}
    >
      {label}
    </button>
  );
}
