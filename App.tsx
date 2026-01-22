
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  CloudInstance, 
  InstanceStatus, 
  MetricPoint, 
  ScaleEvent, 
  PipelineStep 
} from './types';
import Dashboard from './components/Dashboard';
import CodeViewer from './components/CodeViewer';
import PipelineView from './components/PipelineView';
import ArchitectureDiagram from './components/ArchitectureDiagram';
import { Layout, Server, Code, Zap, Activity, Info, ChevronRight, Terminal } from 'lucide-react';

const INITIAL_INSTANCES: CloudInstance[] = [
  {
    id: 'i-0a1b2c3d4e5f',
    name: 'ec2-prod-01',
    ip: '10.0.1.15',
    status: InstanceStatus.RUNNING,
    cpu: 12,
    memory: 45,
    requestsPerSecond: 150,
    uptime: 124500,
    loadType: 'low'
  },
  {
    id: 'i-9f8e7d6c5b4a',
    name: 'ec2-prod-02',
    ip: '10.0.1.28',
    status: InstanceStatus.RUNNING,
    cpu: 15,
    memory: 42,
    requestsPerSecond: 165,
    uptime: 124480,
    loadType: 'low'
  }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'code' | 'pipeline' | 'arch'>('dashboard');
  const [instances, setInstances] = useState<CloudInstance[]>(INITIAL_INSTANCES);
  const [history, setHistory] = useState<MetricPoint[]>([]);
  const [events, setEvents] = useState<ScaleEvent[]>([]);
  const [globalLoad, setGlobalLoad] = useState<'low' | 'medium' | 'high'>('low');
  
  // Simulation Engine: Update metrics every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setInstances(prev => {
        const updated = prev.map(inst => {
          if (inst.status !== InstanceStatus.RUNNING) return inst;
          
          // Noise factors based on global load
          const baseCpu = globalLoad === 'high' ? 75 : globalLoad === 'medium' ? 45 : 15;
          const rpsFactor = globalLoad === 'high' ? 800 : globalLoad === 'medium' ? 400 : 100;
          
          return {
            ...inst,
            cpu: Math.min(100, Math.max(0, baseCpu + (Math.random() * 20 - 10))),
            memory: Math.min(100, Math.max(0, inst.memory + (Math.random() * 2 - 1))),
            requestsPerSecond: Math.max(0, Math.floor(rpsFactor + (Math.random() * 50 - 25))),
            uptime: inst.uptime + 2
          };
        });
        return updated;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [globalLoad]);

  // History Recording
  useEffect(() => {
    const avgCpu = instances.reduce((a, b) => a + b.cpu, 0) / instances.length;
    const avgMem = instances.reduce((a, b) => a + b.memory, 0) / instances.length;
    const totalRps = instances.reduce((a, b) => a + b.requestsPerSecond, 0);
    
    setHistory(prev => {
      const newPoint = {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        cpu: Number(avgCpu.toFixed(1)),
        memory: Number(avgMem.toFixed(1)),
        rps: totalRps,
        count: instances.length
      };
      const newHistory = [...prev, newPoint];
      return newHistory.slice(-20); // Keep last 20 points
    });
  }, [instances]);

  // Auto-Scaling Logic (Triggered by CPU)
  useEffect(() => {
    const avgCpu = instances.reduce((a, b) => a + b.cpu, 0) / instances.length;
    
    // Scale Up
    if (avgCpu > 70 && instances.length < 10) {
      const newId = `i-${Math.random().toString(36).substr(2, 12)}`;
      const newInstance: CloudInstance = {
        id: newId,
        name: `ec2-prod-${(instances.length + 1).toString().padStart(2, '0')}`,
        ip: `10.0.1.${Math.floor(Math.random() * 200) + 50}`,
        status: InstanceStatus.PROVISIONING,
        cpu: 0,
        memory: 0,
        requestsPerSecond: 0,
        uptime: 0,
        loadType: 'low'
      };
      
      setInstances(prev => [...prev, newInstance]);
      setEvents(prev => [{
        id: Math.random().toString(),
        timestamp: new Date(),
        action: 'SCALE_UP',
        reason: `High aggregate CPU utilization detected (${avgCpu.toFixed(1)}%)`
      }, ...prev]);

      // Move from provisioning to running after 5s
      setTimeout(() => {
        setInstances(prev => prev.map(inst => inst.id === newId ? { ...inst, status: InstanceStatus.RUNNING, cpu: 5, memory: 30 } : inst));
      }, 5000);
    }
    
    // Scale Down
    if (avgCpu < 30 && instances.length > 2) {
      const toRemove = instances[instances.length - 1];
      setInstances(prev => prev.map(inst => inst.id === toRemove.id ? { ...inst, status: InstanceStatus.TERMINATING } : inst));
      
      setEvents(prev => [{
        id: Math.random().toString(),
        timestamp: new Date(),
        action: 'SCALE_DOWN',
        reason: `Low aggregate CPU utilization detected (${avgCpu.toFixed(1)}%)`
      }, ...prev]);

      setTimeout(() => {
        setInstances(prev => prev.filter(inst => inst.id !== toRemove.id));
      }, 3000);
    }
  }, [history]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 flex flex-col bg-slate-900/50 backdrop-blur-md">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="text-blue-500 fill-blue-500" size={24} />
            <h1 className="font-bold text-lg tracking-tight">CloudOps <span className="text-blue-500">Pro</span></h1>
          </div>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Deployment System v3.2</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            <Activity size={20} />
            <span className="font-medium">Live Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('arch')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'arch' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            <Layout size={20} />
            <span className="font-medium">Architecture</span>
          </button>
          <button 
            onClick={() => setActiveTab('code')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'code' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            <Code size={20} />
            <span className="font-medium">Source Files</span>
          </button>
          <button 
            onClick={() => setActiveTab('pipeline')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'pipeline' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            <Terminal size={20} />
            <span className="font-medium">CI/CD Pipeline</span>
          </button>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800">
          <div className="bg-slate-800/50 p-3 rounded-lg">
            <h4 className="text-xs font-semibold text-slate-400 mb-2 uppercase">Load Simulator</h4>
            <div className="grid grid-cols-3 gap-1">
              {['low', 'medium', 'high'].map(level => (
                <button
                  key={level}
                  onClick={() => setGlobalLoad(level as any)}
                  className={`text-[10px] py-1 px-2 rounded font-bold transition-all ${globalLoad === level ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}
                >
                  {level.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950">
        <header className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 px-8 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold capitalize text-white">{activeTab} View</h2>
            <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Cloud System Online</span>
              <span className="flex items-center gap-1.5"><ChevronRight size={12} /> Region: us-east-1</span>
              <span className="flex items-center gap-1.5"><ChevronRight size={12} /> Cluster: prod-fleet-01</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <div className="text-right">
                <p className="text-[10px] text-slate-500 font-bold uppercase">Aggregated CPU</p>
                <p className={`text-sm font-mono font-bold ${instances.reduce((a,b)=>a+b.cpu,0)/instances.length > 70 ? 'text-red-400' : 'text-blue-400'}`}>
                  {(instances.reduce((a,b)=>a+b.cpu,0)/instances.length).toFixed(1)}%
                </p>
             </div>
             <div className="w-px h-8 bg-slate-800 mx-2"></div>
             <div className="text-right">
                <p className="text-[10px] text-slate-500 font-bold uppercase">Instances</p>
                <p className="text-sm font-mono font-bold text-white">{instances.length}</p>
             </div>
          </div>
        </header>

        <div className="p-8">
          {activeTab === 'dashboard' && (
            <Dashboard 
              instances={instances} 
              history={history} 
              events={events}
            />
          )}
          {activeTab === 'arch' && (
            <ArchitectureDiagram instancesCount={instances.length} />
          )}
          {activeTab === 'code' && (
            <CodeViewer />
          )}
          {activeTab === 'pipeline' && (
            <PipelineView />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
