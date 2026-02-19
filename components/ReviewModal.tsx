'use client';

import { useState } from 'react';
// import { Dialog } from '@/components/ui/dialog';
import { Star, DollarSign, Check, Loader2, Camera } from 'lucide-react';
import { clsx } from 'clsx';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  activityTitle: string;
  activityId?: string;
  onSubmit: (data: ReviewData) => Promise<void>;
}

export interface ReviewData {
  rating: number;
  cost: number;
  notes: string;
  photo?: File;
}

import { Drawer } from 'vaul';

export function ReviewModal({ isOpen, onClose, activityTitle, onSubmit }: ReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit({
        rating,
        cost: Number(cost) || 0,
        notes,
        photo: photo || undefined
      });
      onClose();
    } catch (error) {
      console.error('Failed to submit review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]" />
        
        {/* Drawer Content */}
        <Drawer.Content className="bg-slate-900 flex flex-col rounded-t-[32px] mt-24 fixed bottom-0 left-0 right-0 max-h-[96vh] z-[70] focus:outline-none border-t border-white/10">
          
          {/* Handle */}
          <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-slate-700 mt-4 mb-4" />

          {/* Header */}
          <div className="px-6 pb-2 text-center space-y-1 shrink-0">
             <Drawer.Title className="text-xl font-serif text-white">Como foi?</Drawer.Title>
             <Drawer.Description className="text-sm text-slate-400 line-clamp-1">{activityTitle}</Drawer.Description>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
             {/* Star Rater */}
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="group relative focus:outline-none transition-transform active:scale-90"
                >
                   <Star 
                     className={clsx(
                       "w-10 h-10 transition-all duration-300",
                       star <= rating 
                         ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]" 
                         : "text-slate-700 group-hover:text-slate-500"
                     )} 
                   />
                </button>
              ))}
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              {/* Cost Input */}
              <div className="bg-slate-950/50 rounded-2xl border border-slate-800 p-4 flex items-center gap-4 focus-within:border-zen-rose/50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div className="flex-1">
                   <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block mb-0.5">
                     Total Gasto (JPY)
                   </label>
                   <input
                     type="number"
                     value={cost}
                     onChange={(e) => setCost(e.target.value)}
                     placeholder="0"
                     className="w-full bg-transparent border-none text-white font-mono placeholder:text-slate-700 focus:ring-0 p-0 text-lg"
                   />
                </div>
              </div>

              {/* Photo Upload */}
              <div className="flex gap-3">
                 <label className="flex-1 bg-slate-950/50 rounded-2xl border border-slate-800 p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-800/50 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                       <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-0.5">
                         Adicionar Foto
                       </div>
                       <div className="text-xs text-slate-400 truncate">
                          {photo ? photo.name : 'Toque para enviar'}
                       </div>
                    </div>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handlePhotoSelect}
                    />
                 </label>
                 
                 {photoPreview && (
                   <div className="w-20 h-20 rounded-2xl border border-white/10 bg-black overflow-hidden shrink-0 relative">
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                   </div>
                 )}
              </div>

              {/* Notes */}
              <div className="bg-slate-950/50 rounded-2xl border border-slate-800 p-4 focus-within:border-zen-rose/50 transition-colors h-32">
                 <textarea
                   value={notes}
                   onChange={(e) => setNotes(e.target.value)}
                   placeholder="Destaques, vibe, notas..."
                   className="w-full h-full bg-transparent border-none text-white text-base placeholder:text-slate-700 focus:ring-0 p-0 resize-none"
                 />
              </div>
            </div>
            
            {/* Spacer for scroll */}
            <div className="h-4" />
          </div>

          {/* Footer (Fixed) */}
          <div className="p-6 pt-4 shrink-0 bg-slate-900 border-t border-white/5 safe-area-bottom">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || rating === 0}
              className={clsx(
                "w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg text-lg",
                rating > 0 
                  ? "bg-zen-rose text-white shadow-zen-rose/20 hover:bg-zen-rose/90" 
                  : "bg-slate-800 text-slate-500 cursor-not-allowed"
              )}
            >
              {isSubmitting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                   <Check className="w-6 h-6" />
                   <span>Check In</span>
                </>
              )}
            </button>
          </div>
        
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
