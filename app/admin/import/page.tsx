'use client';

import { ActivityForm } from '@/components/admin/ActivityForm';
import { supabase } from '@/lib/supabase';
import { useState, useEffect } from 'react';
import { importTrip } from '@/app/actions/admin-import';
import { Loader2 } from 'lucide-react';

export default function AdminImportPage() {
  const [activeTab, setActiveTab] = useState<'visual' | 'json'>('visual');
  const [json, setJson] = useState('{"days": [{"date": "", "activities": []}]}');
  const [targetTripId, setTargetTripId] = useState(process.env.NEXT_PUBLIC_DEFAULT_TRIP_ID || '');
  const [selectedDate, setSelectedDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<any>(null);
  const [hasData, setHasData] = useState(false);

  // Parse JSON safe
  const getParsedData = () => {
    try {
      return JSON.parse(json);
    } catch {
      return { days: [] };
    }
  };

  const parsedData = getParsedData();
  const currentDay = parsedData.days?.[0]; // We focus on single day editing for now

  // Check & Load Data (Fixed)
  useEffect(() => {
    let mounted = true;
    const loadDate = async () => {
      if (!targetTripId || !selectedDate) return;
      
      try {
        const { data, error } = await supabase
          .from('days')
          .select(`
            *,
            activities (*)
          `)
          .eq('trip_id', targetTripId)
          .eq('date', selectedDate)
          .maybeSingle(); // Avoids 406 on empty result

        if (!mounted) return;

        if (data) {
          setHasData(true);
           // Sort activities by time if possible
          const sortedActivities = (data as any).activities?.sort((a: any, b: any) => {
             return (a.start_time || '').localeCompare(b.start_time || '');
          });

          const loadedJson = {
             days: [{
                ...(data as any), // trip properties
                activities: sortedActivities
             }]
          };
          setJson(JSON.stringify(loadedJson, null, 2));
        } else {
          setHasData(false);
          // Only reset if empty JSON structure
          // setJson(JSON.stringify({ days: [{ date: selectedDate, activities: [] }] }, null, 2));
        }
      } catch (err) {
         console.error(err);
      }
    };
    loadDate();
    return () => { mounted = false; };
  }, [targetTripId, selectedDate]);

  // Sync Visual -> JSON
  const updateActivity = (index: number, newData: any) => {
    const data = { ...parsedData };
    if (!data.days[0]) data.days[0] = { date: selectedDate, activities: [] };
    data.days[0].activities[index] = newData;
    setJson(JSON.stringify(data, null, 2));
  };

  const addActivity = () => {
    const data = { ...parsedData };
    if (!data.days[0]) data.days[0] = { date: selectedDate, activities: [] };
    
    data.days[0].activities.push({
      title: "",
      type: "suggestion",
      description: ""
    });
    setJson(JSON.stringify(data, null, 2));
  };

  const removeActivity = (index: number) => {
    const data = { ...parsedData };
    data.days[0].activities.splice(index, 1);
    setJson(JSON.stringify(data, null, 2));
  };

  const handleImport = async () => {
    setIsLoading(true);
    setStatus(null);

    try {
      // Pass targetTripId if user didn't clear it
      const result = await importTrip(json, targetTripId || undefined);
      setStatus(result);
    } catch (e) {
      setStatus({ success: false, message: 'Client-side error invoking action.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    try {
      const data = JSON.parse(json);
      if (!data.days) data.days = [];
      if (data.days.length === 0) {
         data.days.push({ date: date, activities: [] });
      } else {
         data.days[0].date = date; 
      }
      setJson(JSON.stringify(data, null, 2));
    } catch {
      // Ignore
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-zen-rose tracking-wider uppercase">
            Admin / Editor Visual
            </h1>
            <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
                <button 
                    onClick={() => setActiveTab('visual')}
                    className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${activeTab === 'visual' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    Visual
                </button>
                <button 
                    onClick={() => setActiveTab('json')}
                    className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${activeTab === 'json' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    JSON Source
                </button>
            </div>
        </div>

        <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl space-y-6">
          
          {/* Controls */}
          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-slate-500 mb-1">ID da Viagem (Target Trip ID)</label>
               <input 
                 type="text" 
                 value={targetTripId}
                 onChange={(e) => setTargetTripId(e.target.value)}
                 className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-zen-rose"
               />
             </div>
             <div>
               <label className="block text-xs font-bold text-slate-500 mb-1 flex justify-between">
                   Data Alvo
                   {hasData && <span className="text-amber-400">● Tem Dados</span>}
               </label>
               <input 
                 type="date" 
                 value={selectedDate}
                 onChange={(e) => handleDateChange(e.target.value)}
                 className={`w-full bg-slate-900 border rounded-lg px-3 py-2 text-xs text-white ${hasData ? 'border-amber-500/50' : 'border-slate-700'}`}
               />
             </div>
          </div>

          {/* VISUAL EDITOR */}
          {activeTab === 'visual' && (
             <div className="space-y-4">
                {!selectedDate ? (
                    <div className="text-center py-10 text-slate-500 text-sm">Selecione uma data para começar a editar.</div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {currentDay?.activities?.map((act: any, idx: number) => (
                                <ActivityForm 
                                    key={idx} 
                                    data={act} 
                                    onChange={(newData) => updateActivity(idx, newData)}
                                    onRemove={() => removeActivity(idx)}
                                />
                            ))}
                            
                            {/* Add Button */}
                            <button 
                                onClick={addActivity}
                                className="h-full min-h-[160px] rounded-xl border-2 border-dashed border-slate-800 hover:border-zen-rose/50 hover:bg-zen-rose/5 flex flex-col items-center justify-center gap-2 text-slate-600 hover:text-zen-rose transition-all"
                            >
                                <span className="text-2xl">+</span>
                                <span className="text-xs font-bold uppercase tracking-wider">Adicionar Atividade</span>
                            </button>
                        </div>
                    </>
                )}
             </div>
          )}

          {/* JSON EDITOR */}
          {activeTab === 'json' && (
            <textarea
                value={json}
                onChange={(e) => setJson(e.target.value)}
                className="w-full h-96 bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 font-mono text-xs focus:ring-1 focus:ring-zen-rose outline-none resize-none"
            />
          )}

          {/* FOOTER ACTIONS */}
          <div className="flex flex-col items-end gap-4 border-t border-white/5 pt-6">
             {status && (
               <div className={`text-sm text-right ${status.success ? 'text-green-400' : 'text-red-400'}`}>
                 <p>{status.message}</p>
                 {status.tripId && status.tripId !== targetTripId && (
                   <div className="mt-2 p-2 bg-green-900/20 border border-green-500/20 rounded-lg text-xs font-mono">
                     <span className="text-slate-400">Criada: </span>
                     <span className="text-white select-all">{status.tripId}</span>
                   </div>
                 )}
               </div>
             )}
            
            <button
              onClick={handleImport}
              disabled={isLoading || !selectedDate}
              className="px-8 py-3 bg-zen-rose hover:bg-pink-600 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-zen-rose/20"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {targetTripId ? 'Salvar Alterações' : 'Criar Viagem'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
