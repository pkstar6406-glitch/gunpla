import React from 'react';
import { GunplaInfo } from '../types';
import { SciFiBox } from './SciFiBox';
import { Crosshair, Box, Calendar, Tag, Info } from 'lucide-react';

interface GunplaCardProps {
  item: GunplaInfo;
}

const getGradeColor = (grade: string) => {
  const g = grade.toUpperCase();
  // Standard Gunpla
  if (g.includes('PG')) return 'text-purple-400 border-purple-400';
  if (g.includes('MG')) return 'text-yellow-400 border-yellow-400';
  if (g.includes('RG')) return 'text-emerald-400 border-emerald-400';
  if (g.includes('HG')) return 'text-blue-400 border-blue-400';
  if (g.includes('SD')) return 'text-pink-400 border-pink-400';
  
  // Premium / Finished Goods
  if (g.includes('METAL BUILD') || g.includes('MB')) return 'text-orange-400 border-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.3)]';
  if (g.includes('ROBOT') || g.includes('魂')) return 'text-indigo-400 border-indigo-400';
  if (g.includes('GFFMC') || g.includes('COMPOSITE')) return 'text-red-500 border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]';
  if (g.includes('METAL ROBOT')) return 'text-indigo-300 border-indigo-300';
  
  return 'text-slate-300 border-slate-300';
};

export const GunplaCard: React.FC<GunplaCardProps> = ({ item }) => {
  const gradeColorClass = getGradeColor(item.grade);

  const handleCheckSpecs = () => {
    // Open a google search for the specific model name
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(item.name)}`;
    window.open(searchUrl, '_blank');
  };

  return (
    <SciFiBox className="h-full">
      <div className="flex flex-col h-full justify-between">
        <div>
          {/* Header */}
          <div className="flex justify-between items-start mb-2">
            <span className={`font-mono text-xs border px-1.5 py-0.5 rounded ${gradeColorClass} bg-opacity-10 bg-current`}>
              {item.grade}
            </span>
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
               <Box size={12} /> {item.scale}
            </span>
          </div>

          {/* Name - Now displays Japanese per user request */}
          <h4 className="text-lg font-bold text-white mb-1 leading-tight font-sans">{item.name}</h4>
          <p className="text-sm text-cyan-200 mb-4 font-mono">{item.series}</p>

          <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
            <div className="bg-slate-800/50 p-2 rounded border-l-2 border-gunpla-yellow">
              <span className="block text-xs text-slate-400">價格</span>
              <span className="font-mono text-gunpla-yellow">{item.price}</span>
            </div>
            <div className="bg-slate-800/50 p-2 rounded border-l-2 border-cyan-500">
               <span className="block text-xs text-slate-400">發售日</span>
               <div className="flex items-center gap-1 font-mono text-cyan-300">
                  <Calendar size={12} />
                  <span>{item.release_date}</span>
               </div>
            </div>
          </div>

          <p className="text-slate-300 text-sm mb-4 leading-relaxed flex items-start gap-2">
            <Info className="shrink-0 mt-0.5 text-slate-500" size={14} />
            {item.description}
          </p>
        </div>

        <div>
          <div className="flex flex-wrap gap-2 mt-2">
            {item.tags.slice(0, 3).map((tag, idx) => (
              <span key={idx} className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Tag size={10} /> {tag}
              </span>
            ))}
          </div>
          
          <button 
            onClick={handleCheckSpecs}
            className="w-full mt-4 bg-cyan-900/30 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-800 hover:border-cyan-400 transition-all py-2 text-sm font-mono tracking-wider flex items-center justify-center gap-2 group cursor-pointer"
          >
            <Crosshair size={16} className="group-hover:rotate-45 transition-transform" />
            查看規格
          </button>
        </div>
      </div>
    </SciFiBox>
  );
};
