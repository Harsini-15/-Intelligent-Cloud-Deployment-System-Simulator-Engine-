
import React from 'react';
import { Globe, Shield, LayoutGrid, Database, Server, RefreshCw, Layers } from 'lucide-react';

const ArchitectureDiagram: React.FC<{ instancesCount: number }> = ({ instancesCount }) => {
  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 flex flex-col items-center justify-center animate-in zoom-in-95 duration-700 min-h-[600px] relative overflow-hidden">
      
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>

      <div className="relative z-10 flex flex-col items-center w-full max-w-4xl">
        
        {/* Public Internet */}
        <div className="flex flex-col items-center mb-12">
          <div className="p-4 bg-slate-800 rounded-full border-2 border-slate-700 shadow-xl">
            <Globe className="text-blue-400" size={32} />
          </div>
          <span className="mt-2 text-xs font-bold text-slate-500 uppercase tracking-widest">Public Traffic</span>
        </div>

        {/* Entry Line */}
        <div className="w-0.5 h-12 bg-gradient-to-b from-blue-500 to-indigo-500"></div>

        {/* Load Balancer */}
        <div className="w-full flex justify-center -mt-1 mb-12">
          <div className="px-8 py-6 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-900/40 border border-indigo-400 flex flex-col items-center group hover:scale-105 transition-transform">
             <RefreshCw className="text-white mb-2" size={28} />
             <h4 className="text-white font-bold text-sm">Application Load Balancer</h4>
             <p className="text-indigo-100 text-[10px] mt-1">Python Reverse Proxy</p>
          </div>
        </div>

        {/* Auto Scaling Group Wrapper */}
        <div className="w-full relative py-8 px-12 border-2 border-dashed border-slate-700 rounded-3xl">
          <div className="absolute -top-3 left-6 px-3 bg-slate-950 text-slate-400 text-[10px] font-bold uppercase tracking-widest">Auto-Scaling Group (ASG)</div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: Math.min(8, instancesCount) }).map((_, i) => (
              <div key={i} className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl flex flex-col items-center shadow-md animate-in fade-in slide-in-from-top duration-500" style={{ animationDelay: `${i * 100}ms` }}>
                <Server className="text-blue-500 mb-2" size={24} />
                <span className="text-[10px] font-mono text-slate-300">EC2 Node-{i+1}</span>
                <div className="flex gap-1 mt-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500/20"></div>
                </div>
              </div>
            ))}
            {instancesCount > 8 && (
              <div className="bg-slate-800/30 border border-slate-700 border-dashed p-4 rounded-xl flex items-center justify-center text-slate-500 text-xs font-bold">
                +{instancesCount - 8} more
              </div>
            )}
          </div>
        </div>

        {/* Controller Engine Overlay */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 -mr-8">
           <div className="bg-slate-800 border-2 border-slate-700 p-6 rounded-2xl shadow-2xl max-w-[180px] hover:border-blue-500 transition-colors">
              <Layers className="text-blue-500 mb-2" size={24} />
              <h5 className="text-white font-bold text-xs">Scaling Controller</h5>
              <p className="text-slate-500 text-[10px] mt-2 leading-relaxed">
                Monitors aggregate metrics and triggers Docker API scaling.
              </p>
              <div className="mt-3 py-1 px-2 bg-blue-500/10 rounded text-[9px] text-blue-400 font-bold text-center">
                POLLING ACTIVE
              </div>
           </div>
        </div>

        {/* Data Layer */}
        <div className="w-0.5 h-12 bg-gradient-to-b from-indigo-500 to-purple-500"></div>
        <div className="flex flex-col items-center">
          <div className="p-4 bg-purple-600 rounded-xl shadow-lg border border-purple-400">
            <Database className="text-white" size={28} />
          </div>
          <span className="mt-2 text-xs font-bold text-slate-500 uppercase tracking-widest">Shared Redis Cache</span>
        </div>
      </div>
    </div>
  );
};

export default ArchitectureDiagram;
