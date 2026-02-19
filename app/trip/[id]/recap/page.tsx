'use client';

// Standard React import
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Share2, Trophy, Train, Coins, Sparkles } from 'lucide-react';
import { getTripRecap, TripRecapStats } from '@/app/actions/recap-actions';
// import Image from 'next/image'; // Can use if we have configured domains, using img for speed

export default function RecapPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.id as string;
  
  const [stats, setStats] = useState<TripRecapStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tripId) {
      getTripRecap(tripId).then(data => {
        setStats(data);
        setLoading(false);
      });
    }
  }, [tripId]);

  const handleShare = async () => {
    if (!stats) return;

    const text = `Take a look at my Tokyo Trip on ZenTravel! 🇯🇵\n\nTotal Spent: ¥${stats.totalCost.toLocaleString()}\nTop Spot: ${stats.topRatedActivity?.title || 'None'} ⭐️\nTravel Time: ${Math.round(stats.totalTransitMin / 60)}h`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My ZenTravel Recap',
          text: text,
          url: window.location.href
        });
      } catch (err) {
        console.log('Share canceled', err);
      }
    } else {
      navigator.clipboard.writeText(text);
      alert('Stats copied to clipboard! 📋');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111625] flex items-center justify-center">
        <Sparkles className="w-8 h-8 text-zen-rose animate-spin-slow" />
      </div>
    );
  }

  if (!stats) {
     return (
        <div className="min-h-screen bg-[#111625] flex flex-col items-center justify-center text-white gap-4">
           <p>No stats available yet.</p>
           <button onClick={() => router.back()} className="text-zinc-400 underline">Go Back</button>
        </div>
     );
  }

  return (
    <div className="min-h-screen bg-[#111625] text-white p-6 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-zen-rose/20 to-transparent pointer-events-none" />
      
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-8">
        <button 
           onClick={() => router.back()}
           className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
        >
           <ArrowLeft className="w-6 h-6" />
        </button>
        
        <button 
           onClick={handleShare}
           className="p-2 rounded-full bg-zen-rose/20 text-zen-rose hover:bg-zen-rose/30 transition-colors"
        >
           <Share2 className="w-6 h-6" />
        </button>
      </div>

      {/* Main Content - Staggered */}
      <div className="space-y-8 relative z-10 pb-20">
        
        <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.1 }}
           className="text-center space-y-2"
        >
           <h1 className="text-4xl font-serif font-bold italic tracking-tight">Trip Recap</h1>
           <p className="text-zinc-400">Your journey by the numbers</p>
        </motion.div>

        {/* 1. Total Cost */}
        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ delay: 0.2 }}
           className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl text-center space-y-2"
        >
           <div className="w-12 h-12 mx-auto rounded-full bg-amber-500/20 flex items-center justify-center mb-4">
              <Coins className="w-6 h-6 text-amber-500" />
           </div>
           <div className="text-sm font-bold uppercase tracking-wider text-zinc-500">Total Spent</div>
           <div className="text-5xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-br from-amber-200 to-amber-500">
             ¥{stats.totalCost.toLocaleString()}
           </div>
           <div className="text-xs text-zinc-600">Across {stats.totalActivities} activities</div>
        </motion.div>

        {/* 2. Transit Time */}
        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ delay: 0.3 }}
           className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl flex items-center justify-between"
        >
           <div className="space-y-1">
              <div className="text-sm font-bold uppercase tracking-wider text-zinc-500">On The Move</div>
              <div className="text-3xl font-bold font-mono text-blue-400">
                {Math.round(stats.totalTransitMin / 60)}<span className="text-lg">h</span> {stats.totalTransitMin % 60}<span className="text-lg">m</span>
              </div>
           </div>
           <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
              <Train className="w-6 h-6 text-blue-400" />
           </div>
        </motion.div>

        {/* 3. Top Pick */}
        {stats.topRatedActivity && (
          <motion.div 
             initial={{ opacity: 0, scale: 0.95 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.4 }}
             className="relative p-6 rounded-3xl bg-gradient-to-br from-zen-rose/20 to-purple-900/40 border border-zen-rose/20 overflow-hidden"
          >
             {/* Photo Background if available? */}
             {stats.topRatedActivity.photoUrl && (
                <div className="absolute inset-0 opacity-40">
                   <img src={stats.topRatedActivity.photoUrl} alt="Top Pick" className="w-full h-full object-cover" />
                   <div className="absolute inset-0 bg-black/60" />
                </div>
             )}

             <div className="relative z-10 text-center space-y-3">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zen-rose text-white text-xs font-bold uppercase tracking-wider mb-2 shadow-lg shadow-zen-rose/40">
                  <Trophy className="w-3 h-3" /> Top Vibe
               </div>
               <h3 className="text-2xl font-bold">{stats.topRatedActivity.title}</h3>
               <div className="flex justify-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={i < stats.topRatedActivity!.rating ? "opacity-100" : "opacity-30"}>★</span>
                  ))}
               </div>
             </div>
          </motion.div>
        )}

        <div className="text-center pt-8 opacity-50 text-xs tracking-widest uppercase">
           Planned with ZenTravel
        </div>

      </div>
    </div>
  );
}
