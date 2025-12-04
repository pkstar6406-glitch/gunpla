import React, { useState } from 'react';
import { Search, Loader2, AlertCircle, Link as LinkIcon, CircuitBoard, Anchor, ChevronDown } from 'lucide-react';
import { searchGunplaModels } from './services/geminiService';
import { GunplaInfo, Source, SearchState } from './types';
import { GunplaCard } from './components/GunplaCard';
import { SciFiBox } from './components/SciFiBox';

const SAMPLE_QUERIES = [
  "METAL BUILD 攻擊自由",
  "RG 海牛鋼彈",
  "ROBOT魂 風靈鋼彈",
  "GFFMC 飛翼鋼彈零式",
  "MGEX 攻擊自由",
];

export default function App() {
  const [query, setQuery] = useState('');
  const [searchState, setSearchState] = useState<SearchState>(SearchState.IDLE);
  const [loadingMore, setLoadingMore] = useState(false);
  const [results, setResults] = useState<GunplaInfo[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSearch = async (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const q = overrideQuery || query;
    
    if (!q.trim()) return;
    if (overrideQuery) setQuery(overrideQuery);

    setSearchState(SearchState.LOADING);
    setErrorMsg('');
    setResults([]);
    setSources([]);

    try {
      const data = await searchGunplaModels(q);
      if (data.items.length === 0) {
        setErrorMsg("找不到相關的鋼彈模型資料。請嘗試更換關鍵字或機體名稱。");
        setSearchState(SearchState.ERROR);
      } else {
        setResults(data.items);
        setSources(data.sources);
        setSearchState(SearchState.SUCCESS);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("通訊鏈路中斷。無法從資料庫檢索數據，請稍後再試。");
      setSearchState(SearchState.ERROR);
    }
  };

  const handleLoadMore = async () => {
    if (loadingMore || !query) return;
    
    setLoadingMore(true);
    try {
      // Pass the current names to exclude them from the new search
      const currentNames = results.map(item => item.name);
      const data = await searchGunplaModels(query, currentNames);
      
      if (data.items.length > 0) {
        // Filter out any duplicates that might have slipped through based on ID or Name
        const newItems = data.items.filter(newItem => 
          !results.some(existing => existing.name === newItem.name)
        );
        
        if (newItems.length === 0) {
             // If AI returned items but we filtered them all out as duplicates
             setErrorMsg("沒有更多不同的結果了。");
             // Briefly show error then clear it? Or just leave it. 
             // Let's just not update the list.
        } else {
            setResults(prev => [...prev, ...newItems]);
            // Merge sources
            setSources(prev => {
                const newSources = data.sources.filter(ns => !prev.some(ps => ps.url === ns.url));
                return [...prev, ...newSources];
            });
        }
      }
    } catch (err) {
      console.error("Failed to load more", err);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 px-4 pt-8 md:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="mb-12 text-center relative">
        <div className="inline-block relative">
             <h1 className="text-4xl md:text-6xl font-black font-mono tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 uppercase italic">
              Gunpla Scout
            </h1>
            <div className="absolute -right-4 -top-2 text-xs font-mono text-yellow-500 animate-pulse">SYS.ONLINE</div>
        </div>
        <p className="text-slate-400 mt-2 font-mono text-sm tracking-widest uppercase">
          機動戰士鋼彈模型 & 完成品資料庫
        </p>
      </header>

      {/* Search Section */}
      <section className="max-w-3xl mx-auto mb-16">
        <SciFiBox className="!p-1">
          <form onSubmit={(e) => handleSearch(e)} className="flex items-center bg-slate-900 p-2">
            <div className="pl-4 text-cyan-500">
              <Search className="w-6 h-6" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="輸入機體 (例如：METAL BUILD 攻擊自由, RG 海牛)"
              className="w-full bg-transparent border-none text-white px-4 py-3 focus:outline-none focus:ring-0 font-mono text-lg placeholder-slate-600"
            />
            <button 
              type="submit"
              disabled={searchState === SearchState.LOADING}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-6 rounded-sm tracking-wider font-mono transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {searchState === SearchState.LOADING ? '掃描中...' : '啟動搜尋'}
            </button>
          </form>
        </SciFiBox>

        {/* Quick Links */}
        {searchState === SearchState.IDLE && (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <span className="text-slate-500 text-sm font-mono self-center">建議搜尋:</span>
            {SAMPLE_QUERIES.map((q) => (
              <button
                key={q}
                onClick={() => handleSearch(undefined, q)}
                className="text-xs font-mono text-cyan-400 border border-slate-700 bg-slate-800/50 px-3 py-1 hover:border-cyan-500 hover:text-cyan-300 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Loading State */}
      {searchState === SearchState.LOADING && (
        <div className="flex flex-col items-center justify-center py-20 text-cyan-500">
           <div className="relative">
             <div className="absolute inset-0 border-4 border-cyan-900 rounded-full"></div>
             <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
           </div>
           <p className="mt-6 font-mono tracking-widest animate-pulse">正在連線至地球圈資料庫...</p>
        </div>
      )}

      {/* Error State */}
      {searchState === SearchState.ERROR && (
        <div className="max-w-2xl mx-auto mt-8">
           <div className="bg-red-900/20 border border-red-500/50 p-6 flex items-start gap-4 text-red-200">
              <AlertCircle className="w-6 h-6 shrink-0 text-red-500" />
              <div>
                <h3 className="font-bold font-mono text-lg mb-1">系統錯誤</h3>
                <p>{errorMsg}</p>
              </div>
           </div>
        </div>
      )}

      {/* Results Grid */}
      {searchState === SearchState.SUCCESS && (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
          
          <div className="flex items-center gap-2 mb-6 border-b border-slate-800 pb-2">
            <CircuitBoard className="text-cyan-500" size={20} />
            <h2 className="text-xl font-mono text-white">搜尋結果：發現 {results.length} 筆機體資料</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((item, index) => (
              <GunplaCard key={`${item.id}-${index}`} item={item} />
            ))}
          </div>

          {/* Load More Button */}
          <div className="mt-12 text-center">
            {loadingMore ? (
               <div className="flex items-center justify-center gap-3 text-cyan-500 font-mono">
                  <Loader2 className="animate-spin" size={20} />
                  <span>正在檢索額外數據...</span>
               </div>
            ) : (
               <button
                 onClick={handleLoadMore}
                 className="group relative inline-flex items-center justify-center px-8 py-3 font-mono font-bold text-white transition-all duration-200 bg-slate-800 font-lg hover:bg-slate-700 border border-slate-600 hover:border-cyan-500"
               >
                 <span className="absolute w-0 h-0 transition-all duration-200 border-t-2 border-r-2 border-cyan-500 top-0 right-0 group-hover:w-full group-hover:h-full opacity-0 group-hover:opacity-100"></span>
                 <span className="absolute w-0 h-0 transition-all duration-200 border-b-2 border-l-2 border-cyan-500 bottom-0 left-0 group-hover:w-full group-hover:h-full opacity-0 group-hover:opacity-100"></span>
                 <span className="flex items-center gap-2">
                   顯示更多結果 <ChevronDown className="group-hover:translate-y-1 transition-transform" />
                 </span>
               </button>
            )}
          </div>

          {/* Sources / Grounding */}
          {sources.length > 0 && (
            <div className="mt-16 border-t border-slate-800 pt-8">
              <div className="flex items-center gap-2 mb-4">
                <Anchor className="text-slate-500" size={16} />
                <h3 className="text-sm font-mono text-slate-400">資料來源與引用</h3>
              </div>
              <div className="flex flex-wrap gap-4">
                {sources.slice(0, 8).map((source, idx) => (
                  <a 
                    key={idx} 
                    href={source.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-slate-500 hover:text-cyan-400 transition-colors bg-slate-900 border border-slate-800 px-3 py-2 rounded max-w-xs truncate"
                  >
                    <LinkIcon size={12} />
                    <span className="truncate">{source.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
