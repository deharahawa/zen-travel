'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MapPin, Sparkles, Loader2, Gavel, Moon, Trophy } from 'lucide-react';
import { generateTrip } from '@/app/actions/generate-trip';
import { saveActivities } from '@/app/actions/save-activities';
import { createDemoPoll } from '@/app/actions/poll-actions';
import { SuggestionsModal } from './SuggestionsModal';
import { WishlistDrawer } from './WishlistDrawer';
import { NightConciergeWizard } from './NightConciergeWizard';
import { ActivityInsert } from '@/types/database';

interface FloatingMenuProps {
  tripId?: string;
  dayId?: string;
  onTripUpdate?: () => void;
}

export function FloatingMenu({ tripId, dayId, onTripUpdate }: FloatingMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Modals / Drawers State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  
  const [suggestions, setSuggestions] = useState<ActivityInsert[]>([]);

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleAISuggest = async () => {
    if (!dayId) {
       alert('Nenhum dia selecionado!');
       return;
    }

    setIsGenerating(true);
    setIsOpen(false);

    try {
      const result = await generateTrip({ dayId });
      if (result.success && result.data) {
        setSuggestions(result.data as ActivityInsert[]);
        setIsModalOpen(true);
      } else {
        alert(`Erro: ${result.error}`);
      }
    } catch {
       alert('Erro de conexão.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirmSuggestions = async (selected: ActivityInsert[]) => {
    setIsSaving(true);
    try {
      const result = await saveActivities(selected);
      if (result.success) {
        setIsModalOpen(false);
        onTripUpdate?.();
      } else {
        alert('Erro ao salvar: ' + result.error);
      }
    } catch {
      alert('Erro inesperado ao salvar.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleStartPoll = async () => {
     if (!tripId) {
        alert('ID da viagem ausente para votação');
        return;
     }
     setIsOpen(false);
     const res = await createDemoPoll(tripId);
     if (res.error) alert(res.error);
  };

  // Define menu items
  const menuItems = [
    { 
      label: 'Night Concierge', 
      icon: <Moon className="w-5 h-5" />, 
      color: 'bg-indigo-600',
      action: () => {
         setIsOpen(false);
         setIsConciergeOpen(true);
      }
    },
    { 
      label: 'Desejos', 
      icon: <Sparkles className="w-5 h-5" />, 
      color: 'bg-teal-500',
      action: () => {
         setIsOpen(false);
         setIsWishlistOpen(true);
      }
    },
    { 
      label: 'Novo Local', 
      icon: <MapPin className="w-5 h-5" />, 
      color: 'bg-blue-500',
      action: () => console.log('Add Place clicked') 
    },
    { 
      label: 'Iniciar Votação', 
      icon: <Gavel className="w-5 h-5" />, 
      color: 'bg-orange-500',
      action: handleStartPoll 
    },
    { 
      label: 'Sugestão IA', 
      icon: <Sparkles className="w-5 h-5" />, 
      color: 'bg-purple-600',
      action: handleAISuggest 
    },
    { 
      label: 'Recap', 
      icon: <Trophy className="w-5 h-5" />, 
      color: 'bg-zen-rose', // using custom color or pink-600
      action: () => {
         if (tripId) window.location.href = `/trip/${tripId}/recap`;
      } 
    },
  ];

  return (
    <>
      <SuggestionsModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        suggestions={suggestions}
        onConfirm={handleConfirmSuggestions}
        isLoading={isSaving}
      />

      {tripId && (
        <>
          <WishlistDrawer 
            tripId={tripId} 
            isOpen={isWishlistOpen} 
            onOpenChange={setIsWishlistOpen} 
          />
          <NightConciergeWizard
            tripId={tripId}
            isOpen={isConciergeOpen}
            onClose={() => setIsConciergeOpen(false)}
          />
        </>
      )}

      <div className="fixed bottom-8 right-6 z-40 flex flex-col items-end pointer-events-none">
        <div className="pointer-events-auto relative">
          <AnimatePresence>
            {isOpen && (
              <div className="absolute bottom-16 right-0 space-y-3 min-w-[170px]">
                {menuItems.map((item, index) => (
                  <motion.button
                    key={item.label}
                    initial={{ opacity: 0, x: 20, scale: 0.8 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 20, scale: 0.8 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={item.action}
                    className="flex items-center justify-end gap-3 w-full group"
                  >
                    <span className="text-white text-sm font-medium bg-slate-900/80 backdrop-blur px-3 py-1.5 rounded-xl shadow-lg border border-white/10">
                      {item.label}
                    </span>
                    <div className={`w-10 h-10 rounded-full ${item.color} flex items-center justify-center shadow-lg text-white group-hover:scale-110 transition-transform`}>
                      {item.icon}
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </AnimatePresence>

          <button
            onClick={toggleMenu}
            disabled={isGenerating}
            className={`flex items-center justify-center w-14 h-14 rounded-full shadow-[0_0_20px_rgba(255,29,141,0.4)] transition-all active:scale-95 ${
              isGenerating ? 'bg-slate-800 cursor-wait' : 'bg-gradient-to-br from-zen-rose to-pink-600 hover:scale-105'
            }`}
          >
            {isGenerating ? (
              <Loader2 className="w-6 h-6 text-zen-rose animate-spin" />
            ) : (
              <motion.div
                animate={{ rotate: isOpen ? 135 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Plus className="w-7 h-7 text-white" />
              </motion.div>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
