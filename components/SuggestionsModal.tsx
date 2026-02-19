'use client';

import { useState, useEffect } from 'react';
import { ActivityInsert } from '@/types/database';
import { X, Check, Sparkles, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  suggestions: ActivityInsert[];
  onConfirm: (selected: ActivityInsert[]) => void;
  isLoading?: boolean;
}

export function SuggestionsModal({ isOpen, onClose, suggestions, onConfirm, isLoading }: SuggestionsModalProps) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  // Reset selection when new suggestions arrive
  useEffect(() => {
    if (isOpen) {
      // Default: Select ALL
      setSelectedIndices(suggestions.map((_, i) => i));
    }
  }, [isOpen, suggestions]);

  const toggleSelection = (index: number) => {
    setSelectedIndices(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index) 
        : [...prev, index]
    );
  };

  const toggleAll = () => {
    if (selectedIndices.length === suggestions.length) {
      setSelectedIndices([]);
    } else {
      setSelectedIndices(suggestions.map((_, i) => i));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-2xl bg-slate-900/90 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/20 rounded-xl">
              <Sparkles className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Curadoria IA</h2>
              <p className="text-xs text-slate-400">Selecione as melhores sugestões para seu roteiro.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-3 flex justify-between items-center bg-slate-950/50 border-b border-white/5 text-xs">
          <span className="text-slate-500">
            {selectedIndices.length} de {suggestions.length} selecionados
          </span>
          <button 
            onClick={toggleAll}
            className="text-zen-rose hover:text-pink-400 font-medium transition-colors"
          >
            {selectedIndices.length === suggestions.length ? 'Desmarcar Todos' : 'Selecionar Todos'}
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {suggestions.map((item, idx) => {
            const isSelected = selectedIndices.includes(idx);
            return (
              <div 
                key={idx}
                onClick={() => toggleSelection(idx)}
                className={`
                  relative group cursor-pointer p-4 rounded-2xl border transition-all duration-200
                  ${isSelected 
                    ? 'bg-purple-500/10 border-purple-500/50 shadow-[0_0_15px_-5px_rgba(168,85,247,0.4)]' 
                    : 'bg-slate-800/30 border-slate-700/50 hover:bg-slate-800/50'}
                `}
              >
                <div className="flex gap-4">
                  {/* Checkbox */}
                  <div className={`
                    w-6 h-6 rounded-full flex items-center justify-center border transition-colors mt-1
                    ${isSelected ? 'bg-purple-500 border-purple-500' : 'border-slate-600 bg-transparent'}
                  `}>
                    {isSelected && <Check className="w-4 h-4 text-white" />}
                  </div>

                  {/* Content */}
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between items-start">
                      <h3 className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                        {item.title}
                      </h3>
                      {item.ai_metadata?.tags && (
                        <div className="flex gap-1">
                          {item.ai_metadata.tags.slice(0, 2).map((tag, tIdx) => (
                             <span key={tIdx} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5">
                               {tag}
                             </span>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {item.description}
                    </p>

                    {item.location_address && (
                       <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                         <MapPin className="w-3 h-3" />
                         {item.location_address}
                       </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/5 bg-slate-900">
          <button
            onClick={() => onConfirm(selectedIndices.map(i => suggestions[i]))}
            disabled={isLoading || selectedIndices.length === 0}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-xl shadow-lg shadow-purple-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? 'Salvando...' : `Confirmar (${selectedIndices.length})`}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
