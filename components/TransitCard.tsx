'use client';

import { Activity } from '@/app/types';
import { estimateTravel } from '@/lib/travel-logic';
import { Footprints, Train, ExternalLink } from 'lucide-react';

interface TransitCardProps {
  from: Activity;
  to: Activity;
}

export interface TransitDetails {
  mode: 'walking' | 'transit';
  durationMin: number;
  distanceKm: number;
  price?: number;
  stations?: string; // e.g. "Shinjuku -> Shibuya"
}

export function TransitCard({ from, to }: TransitCardProps) {
  const clientEstimate = estimateTravel(
    from.location.lat, 
    from.location.lng, 
    to.location.lat, 
    to.location.lng
  );

  // Slice 10: Use AI Metadata if available (from Concierge)
  // We prioritize AI's "Stations" and "Price" but trust Client's "Duration" (physics)
  // unless AI explicitly overrides mode? For now, simple merge.
  const aiInfo = to.transit_info;

  const display = {
      mode: clientEstimate.mode,
      duration: clientEstimate.durationMin,
      price: aiInfo?.price,
      stations: aiInfo?.stations
  };

  // Slice 10 Refinement: Use Name/Address for destination to ensures better POI snapping in Japan
  // (e.g. correct station entrance vs generic lat/long in middle of building)
  const originParam = `${from.location.lat},${from.location.lng}`;
  const destName = encodeURIComponent(`${to.title} ${to.location.address}`);
  // Fallback to coordinates if title/address are missing (unlikely) or just purely appended? 
  // Google Maps `destination` param handles address/name queries perfectly.
  
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${originParam}&destination=${destName}&travelmode=${display.mode}`;

  return (
    <div className="relative pl-8 py-2 group">
      {/* Dashed Connector Line */}
      <div className="absolute left-[19px] top-0 bottom-0 w-0.5 border-l-2 border-dashed border-slate-700/50 group-hover:border-slate-600 transition-colors" />

      {/* The Transit Pill */}
      <a 
        href={googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-400 hover:text-white hover:border-slate-600 hover:bg-slate-800 transition-all active:scale-95"
      >
        {display.mode === 'walking' ? (
          <Footprints className="w-3.5 h-3.5 text-emerald-500/80" />
        ) : (
          <Train className="w-3.5 h-3.5 text-blue-400/80" />
        )}
        
        <div className="flex flex-col leading-none gap-0.5">
          <span className="font-mono">
            {display.duration} min {display.mode}
          </span>
          {/* Show details if available */}
          {(display.stations || display.price) && (
            <span className="text-[10px] text-slate-500 font-sans">
               {display.stations && <span>{display.stations}</span>}
               {display.stations && display.price && <span> • </span>}
               {display.price && <span>¥{display.price}</span>}
            </span>
          )}
        </div>
        
        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity -ml-1" />
      </a>
    </div>
  );
}
