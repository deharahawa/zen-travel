'use client';

import { useState, useEffect } from 'react';
import { X, MapPin, Clock } from 'lucide-react';

interface ActivityData {
  title: string;
  description?: string;
  type: 'anchor' | 'suggestion';
  start_time?: string;
  end_time?: string;
  location_address?: string;
  ai_metadata?: { tags?: string[] };
}

interface ActivityFormProps {
  data: ActivityData;
  onChange: (data: ActivityData) => void;
  onRemove: () => void;
}

export function ActivityForm({ data, onChange, onRemove }: ActivityFormProps) {
  const handleChange = (field: keyof ActivityData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-700/50 space-y-3 group hover:border-zen-rose/30 transition-colors">
      
      {/* Header: Type and Remove */}
      <div className="flex justify-between items-start">
        <select
          value={data.type}
          onChange={(e) => handleChange('type', e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-300 focus:border-zen-rose outline-none"
        >
          <option value="anchor">Fixo (Âncora)</option>
          <option value="suggestion">Sugestão (Flex)</option>
        </select>
        <button 
          onClick={onRemove}
          className="p-1 rounded-full hover:bg-red-500/20 text-slate-600 hover:text-red-400 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Fields */}
      <input
        type="text"
        placeholder="Activity Title"
        value={data.title}
        onChange={(e) => handleChange('title', e.target.value)}
        className="w-full bg-transparent border-b border-transparent focus:border-zen-rose/50 outline-none text-sm font-medium text-white placeholder-slate-600 pb-1"
      />

      <textarea
        placeholder="Descrição"
        value={data.description || ''}
        onChange={(e) => handleChange('description', e.target.value)}
        rows={2}
        className="w-full bg-transparent resize-none text-xs text-slate-400 placeholder-slate-700 outline-none"
      />

      {/* Details Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 bg-slate-950/50 rounded px-2 py-1.5 border border-slate-800">
           <Clock className="w-3 h-3 text-slate-500" />
           <div className="flex gap-1">
             <input 
               type="time" 
               value={data.start_time || ''}
               onChange={(e) => handleChange('start_time', e.target.value)}
               className="bg-transparent text-[10px] text-slate-300 w-12 outline-none"
             />
             <span className="text-slate-600 text-[10px]">-</span>
             <input 
               type="time" 
               value={data.end_time || ''}
               onChange={(e) => handleChange('end_time', e.target.value)}
               className="bg-transparent text-[10px] text-slate-300 w-12 outline-none"
             />
           </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-950/50 rounded px-2 py-1.5 border border-slate-800">
           <MapPin className="w-3 h-3 text-slate-500" />
           <input
             type="text"
             placeholder="Localização"
             value={data.location_address || ''}
             onChange={(e) => handleChange('location_address', e.target.value)}
             className="bg-transparent text-[10px] text-slate-300 w-full outline-none placeholder-slate-600"
           />
        </div>
      </div>
    </div>
  );
}
