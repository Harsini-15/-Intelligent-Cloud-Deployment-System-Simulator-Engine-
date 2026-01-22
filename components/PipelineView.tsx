
import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Loader2, Play, Terminal, XCircle } from 'lucide-react';

const PipelineView: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [steps, setSteps] = useState([
    { name: 'Source Build', status: 'pending' },
    { name: 'Unit Tests', status: 'pending' },
    { name: 'Docker Build', status: 'pending' },
    { name: 'Security Scan', status: 'pending' },
    { name: 'Deploy to Staging', status: 'pending' }
  ]);

  const runPipeline = async () => {
    setIsRunning(true);
    setActiveStep(0);
    setLogs(['[SYSTEM] Initializing deployment pipeline...']);
    
    const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

    for (let i = 0; i < steps.length; i++) {
      setActiveStep(i);
      setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'running' } : s));
      
      // Simulate work
      setLogs(prev => [...prev, `[${steps[i].name}] Started...`]);
      await sleep(1500);
      
      if (i === 1) {
        setLogs(prev => [...prev, `[Unit Tests] Running 45 tests...`]);
        await sleep(1000);
        setLogs(prev => [...prev, `[Unit Tests] Pass: 45, Fail: 0`]);
      }

      if (i === 2) {
        setLogs(prev => [...prev, `[Docker] Building image python-app:v2.4.1...`]);
        await sleep(2000);
      }
      
      setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'success' } : s));
      setLogs(prev => [...prev, `[${steps[i].name}] Completed successfully.`]);
    }
    
    setIsRunning(false);
    setActiveStep(null);
    setLogs(prev => [...prev, '[SYSTEM] Deployment successful. Green traffic routing enabled.']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-right-4 duration-500">
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-white">Pipeline Execution</h3>
            <button 
              onClick={runPipeline}
              disabled={isRunning}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all ${isRunning ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/20'}`}
            >
              {isRunning ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} />}
              {isRunning ? 'Running...' : 'Run Pipeline'}
            </button>
          </div>

          <div className="space-y-4">
            {steps.map((step, idx) => (
              <div key={idx} className="flex items-center gap-4 group">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    step.status === 'success' ? 'bg-green-500 text-slate-950' : 
                    step.status === 'running' ? 'bg-blue-500 text-white animate-pulse' :
                    'bg-slate-800 text-slate-500'
                  }`}>
                    {step.status === 'success' ? <CheckCircle2 size={18} /> : 
                     step.status === 'running' ? <Loader2 className="animate-spin" size={18} /> : 
                     <Circle size={10} />}
                  </div>
                  {idx < steps.length - 1 && (
                    <div className={`w-0.5 h-8 ${step.status === 'success' ? 'bg-green-500' : 'bg-slate-800'}`}></div>
                  )}
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-bold ${step.status === 'running' ? 'text-blue-400' : 'text-slate-300'}`}>{step.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">{step.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
            <h4 className="text-xs font-bold text-slate-400 mb-2 uppercase flex items-center gap-2">
                <Terminal size={14} /> Pipeline Info
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
                This pipeline simulates a Blue-Green deployment strategy. Each stage represents a critical production gate.
            </p>
        </div>
      </div>

      <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col min-h-[500px]">
        <div className="p-3 border-b border-slate-800 bg-slate-900/50 flex items-center gap-2">
           <div className="flex gap-1.5 mr-4">
              <div className="w-3 h-3 rounded-full bg-red-500/30"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/30"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/30"></div>
           </div>
           <span className="text-xs font-mono text-slate-500">pipeline-exec-7832.log</span>
        </div>
        <div className="flex-1 p-6 font-mono text-xs overflow-y-auto space-y-1">
          {logs.length === 0 ? (
            <span className="text-slate-700">Waiting for trigger...</span>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className="flex gap-4">
                <span className="text-slate-700 select-none">[{idx + 1}]</span>
                <span className={`${log.includes('successful') ? 'text-green-400' : log.includes('[SYSTEM]') ? 'text-blue-400' : 'text-slate-300'}`}>
                  {log}
                </span>
              </div>
            ))
          )}
          {isRunning && <div className="w-2 h-4 bg-slate-600 animate-pulse inline-block ml-11"></div>}
        </div>
      </div>
    </div>
  );
};

export default PipelineView;
