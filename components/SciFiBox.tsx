import React from 'react';

interface SciFiBoxProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

export const SciFiBox: React.FC<SciFiBoxProps> = ({ children, className = '', title }) => {
  return (
    <div className={`relative group ${className}`}>
      {/* Corner Decorations */}
      <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-cyan-500 rounded-tl-sm z-10"></div>
      <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-cyan-500 rounded-tr-sm z-10"></div>
      <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-cyan-500 rounded-bl-sm z-10"></div>
      <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-cyan-500 rounded-br-sm z-10"></div>

      {/* Main Container */}
      <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700 p-6 shadow-[0_0_15px_rgba(0,168,232,0.1)] h-full overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,168,232,0.2)] hover:border-cyan-500/50 relative">
        
        {/* Scanline effect overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] opacity-10 pointer-events-none"></div>

        {title && (
          <div className="mb-4 border-b border-slate-700 pb-2 flex items-center justify-between">
            <h3 className="font-mono text-xl font-bold text-cyan-400 uppercase tracking-widest">{title}</h3>
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-slate-600 rounded-full"></div>
            </div>
          </div>
        )}
        
        <div className="relative z-0">
          {children}
        </div>
      </div>
    </div>
  );
};