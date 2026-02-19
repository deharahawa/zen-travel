'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button'; // Assuming we have this
import { Sparkles, Moon, Check, Loader2, Map } from 'lucide-react';
import { planNextDay } from '@/app/actions/concierge-actions';
import { saveActivities } from '@/app/actions/save-activities';
import { ActivityInsert } from '@/types/database';

interface NightConciergeWizardProps {
  tripId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function NightConciergeWizard({ tripId, isOpen, onClose }: NightConciergeWizardProps) {
  const [step, setStep] = useState<'vibe' | 'thinking' | 'proposal' | 'success'>('vibe');
  const [fatigue, setFatigue] = useState([50]); // 0 = Dead, 100 = Fresh
  const [wakeTime, setWakeTime] = useState([9]); // 7am - 11am
  const [weather] = useState('sunny'); // Mocked for now
  
  const [proposal, setProposal] = useState<ActivityInsert[]>([]);
  const [loading, setLoading] = useState(false);

  const handlePlan = async (surpriseMe: boolean = false) => {
    setStep('thinking');
    setLoading(true);

    try {
      const res = await planNextDay({
        tripId,
        fatigueLevel: fatigue[0],
        wakeUpTime: wakeTime[0],
        weather,
        surpriseMe
      });

      if (res.success && res.data) {
        setProposal(res.data);
        setStep('proposal');
      } else {
        alert('AI failed to plan: ' + res.error);
        setStep('vibe');
      }
    } catch (e) {
      console.error(e);
      setStep('vibe');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    setLoading(true);
    await saveActivities(proposal);
    setLoading(false);
    setStep('success'); // Show success animation
    
    // Wait for animation then close
    setTimeout(() => {
        onClose();
        setStep('vibe'); // Reset for next time
    }, 1500);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-slate-950 border-slate-800 text-white p-0 overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 to-slate-900 p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50">
               <Moon className="w-5 h-5 text-indigo-300" />
             </div>
             <div>
               <h2 className="text-xl font-bold">Night Concierge</h2>
               <p className="text-xs text-indigo-300">Planejando para Amanhã</p>
             </div>
          </div>
        </div>
// ... (middle content skipped by replace_file_content logic if not targeted, but here I am targeting start/end. Wait, I should do multiple replace calls or use multi-replace if non-contiguous. I will use multi-replace for cleanliness next time. For now I must use separate calls if I can't encompass all.
// Actually, I can TARGET the header separately from the footer.
// Let's just target the header first).

        <div className="bg-gradient-to-r from-indigo-900 to-slate-900 p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50">
               <Moon className="w-5 h-5 text-indigo-300" />
             </div>
             <div>
               <h2 className="text-xl font-bold">Concierge Noturno</h2>
               <p className="text-xs text-indigo-300">Planejando para Amanhã</p>
             </div>
          </div>
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: VIBE CHECK */}
            {step === 'vibe' && (
              <motion.div
                key="vibe"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-slate-300">Vibe do Grupo</label>
                    <span className="text-xs font-mono text-slate-500">{fatigue[0]}%</span>
                  </div>
                  <Slider 
                    value={fatigue} 
                    onValueChange={setFatigue} 
                    max={100} 
                    step={10} 
                    className="cursor-pointer"
                  />
                  <p className="text-xs text-slate-500">
                    {fatigue[0] < 30 ? "Modo Zumbi 🧟‍♂️" : fatigue[0] > 70 ? "Pronto pra Correr 🏃‍♂️" : "Relaxado 🧘‍♂️"}
                  </p>
                </div>

                <div className="space-y-4">
                   <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-slate-300">Horário de Despertar</label>
                    <span className="text-xs font-mono text-slate-500">{wakeTime[0]}:00</span>
                  </div>
                  <Slider 
                    value={wakeTime} 
                    onValueChange={setWakeTime} 
                    min={6}
                    max={12} 
                    step={1} 
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <Button onClick={() => handlePlan(false)} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white h-12 rounded-xl text-base font-semibold shadow-lg shadow-indigo-600/20">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Gerar Plano
                  </Button>
                  
                  <Button onClick={() => handlePlan(true)} variant="outline" className="w-full border-dashed border-slate-700 hover:bg-slate-800 text-slate-400 h-10 rounded-xl text-xs uppercase tracking-wider">
                    🎲 Surpreenda-me (Modo Preguiça)
                  </Button>
                </div>

              </motion.div>
            )}

            {/* STEP 2: THINKING */}
            {step === 'thinking' && (
              <motion.div
                key="thinking"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center justify-center py-10 space-y-6 text-center"
              >
                <div className="relative">
                   <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 animate-pulse" />
                   <Sparkles className="w-16 h-16 text-indigo-400 animate-spin-slow relative z-10" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white">Consultando o Oráculo...</h3>
                  <p className="text-sm text-slate-500 mt-2">Verificando clima, cansaço e desejos.</p>
                </div>
              </motion.div>
            )}

            {/* STEP 3: PROPOSAL */}
            {step === 'proposal' && (
              <motion.div
                key="proposal"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6"
              >
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                   {proposal.map((activity, idx) => (
                     <div key={idx} className="bg-slate-900/50 border border-slate-800 p-3 rounded-lg flex gap-3">
                        <div className="w-10 h-10 rounded bg-indigo-900/30 flex items-center justify-center text-indigo-400 font-bold shrink-0">
                          {idx + 1}
                        </div>
                        <div>
                           <h4 className="text-sm font-bold text-white">{activity.title}</h4>
                           <p className="text-xs text-slate-400 line-clamp-2">{activity.description}</p>
                           {activity.location_address && (
                             <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-500">
                               <Map className="w-3 h-3" />
                               {activity.location_address}
                             </div>
                           )}
                        </div>
                     </div>
                   ))}
                </div>

                <div className="flex gap-3">
                   <Button variant="outline" onClick={() => setStep('vibe')} className="flex-1 border-slate-700 hover:bg-slate-800 text-slate-300">
                     Voltar
                   </Button>
                   <Button onClick={handleAccept} disabled={loading} className="flex-1 bg-green-600 hover:bg-green-500 text-white relative overflow-hidden">
                      {loading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            Aceitar Plano
                          </>
                      )}
                      {/* Success particle effect could go here if using a library, but simplest is just clear feedback */}
                   </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: SUCCESS ANIMATION (Optional State) */}
            {step === 'success' && (
                <motion.div
                    key="success"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 1.5, opacity: 0 }}
                    className="flex flex-col items-center justify-center py-12 space-y-4"
                >
                    <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center border-2 border-green-500">
                        <Check className="w-10 h-10 text-green-500" />
                    </div>
                    <div className="text-center">
                        <h3 className="text-xl font-bold text-white">Plano Confirmado!</h3>
                        <p className="text-slate-400 text-sm">Seu novo itinerário está pronto.</p>
                    </div>
                </motion.div>
            )}

          </AnimatePresence>
        </div>

      </DialogContent>
    </Dialog>
  );
}
