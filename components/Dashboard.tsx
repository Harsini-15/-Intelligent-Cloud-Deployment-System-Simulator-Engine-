
import React from 'react';
import { 
  CloudInstance, 
  MetricPoint, 
  ScaleEvent, 
  InstanceStatus 
} from '../types';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
// Added Info to the imports from lucide-react
import { Server, Activity, ArrowUpRight, ArrowDownRight, Clock, Hash, Cpu, LayoutGrid, List, Info } from 'lucide-react';

interface DashboardProps {
  instances: CloudInstance[];
  history: MetricPoint[];
  events: ScaleEvent[];
}

const Dashboard: React.FC<DashboardProps> = ({ instances, history, events }) => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total Instances" 
          value={instances.length} 
          icon={<Server className="text-blue-500" />} 
          trend={instances.length > 2 ? 'up' : 'neutral'}
        />
        <StatCard 
          label="Avg CPU Usage" 
          value={`${(instances.reduce((a, b) => a + b.cpu, 0) / instances.length).toFixed(1)}%`} 
          icon={<Cpu className="text-purple-500" />} 
          trend={history.length > 1 && history[history.length-1].cpu > history[history.length-2].cpu ? 'up' : 'down'}
        />
        <StatCard 
          label="Throughput" 
          value={`${instances.reduce((a, b) => a + b.requestsPerSecond, 0).toLocaleString()} req/s`} 
          icon={<Activity className="text-green-500" />} 
          trend="neutral"
        />
        <StatCard 
          label="Active Alarms" 
          value={0} 
          icon={<Hash className="text-orange-500" />} 
          trend="neutral"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Real-time Charts */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-200">System Performance History</h3>
              <div className="flex gap-2 text-[10px] font-bold uppercase tracking-wider">
                <span className="flex items-center gap-1 text-blue-400"><span className="w-2 h-0.5 bg-blue-400"></span> CPU</span>
                <span className="flex items-center gap-1 text-green-400"><span className="w-2 h-0.5 bg-green-400"></span> RAM</span>
              </div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="cpu" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCpu)" strokeWidth={2} isAnimationActive={false} />
                  <Area type="monotone" dataKey="memory" stroke="#22c55e" fillOpacity={1} fill="url(#colorMem)" strokeWidth={2} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Scaling Events */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
             <h3 className="font-bold text-slate-200 mb-4">Auto-Scaling Logs</h3>
             <div className="space-y-3">
               {events.length === 0 ? (
                 <p className="text-slate-500 text-sm py-4 italic">No scaling events recorded yet...</p>
               ) : (
                 events.map(event => (
                   <div key={event.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/40 border border-slate-800/60">
                     <div className={`p-2 rounded-full ${event.action === 'SCALE_UP' ? 'bg-blue-500/20 text-blue-500' : 'bg-orange-500/20 text-orange-500'}`}>
                        {event.action === 'SCALE_UP' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between">
                          <span className="text-sm font-bold text-slate-200">{event.action.replace('_', ' ')}</span>
                          <span className="text-[10px] text-slate-500">{event.timestamp.toLocaleTimeString()}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{event.reason}</p>
                     </div>
                   </div>
                 ))
               )}
             </div>
          </div>
        </div>

        {/* Instances List */}
        <div className="space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
              <h3 className="font-bold text-slate-200 text-sm">Compute Fleet</h3>
              <div className="flex gap-2">
                <button className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded"><LayoutGrid size={14} /></button>
                <button className="p-1.5 text-blue-400 bg-blue-500/10 rounded"><List size={14} /></button>
              </div>
            </div>
            <div className="divide-y divide-slate-800 max-h-[600px] overflow-y-auto">
              {instances.map(inst => (
                <div key={inst.id} className="p-4 hover:bg-slate-800/30 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white">{inst.name}</h4>
                      <p className="text-[10px] font-mono text-slate-500">{inst.id} • {inst.ip}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                      inst.status === InstanceStatus.RUNNING ? 'bg-green-500/20 text-green-500' :
                      inst.status === InstanceStatus.PROVISIONING ? 'bg-blue-500/20 text-blue-500 animate-pulse' :
                      'bg-red-500/20 text-red-500'
                    }`}>
                      {inst.status}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>CPU</span>
                      <span>{inst.cpu.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${inst.cpu > 80 ? 'bg-red-500' : inst.cpu > 50 ? 'bg-orange-400' : 'bg-blue-500'}`}
                        style={{ width: `${inst.cpu}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[10px]">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Clock size={12} />
                      <span>Uptime: {Math.floor(inst.uptime / 60)}m</span>
                    </div>
                    <div className="text-slate-400">
                      <span className="font-bold text-slate-200">{inst.requestsPerSecond}</span> RPS
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-600 rounded-xl p-6 text-white shadow-xl shadow-blue-900/20 overflow-hidden relative group">
             <div className="relative z-10">
               <h3 className="font-bold text-lg mb-2">Architect's Tip</h3>
               <p className="text-blue-100 text-sm leading-relaxed">
                 Aggregate CPU is above 70%. The Auto-Scaling group (ASG) is preparing to launch 1 additional instance to distribute the load across the fleet.
               </p>
             </div>
             <Info className="absolute -bottom-2 -right-2 text-blue-500/30 group-hover:scale-110 transition-transform" size={100} />
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend: 'up' | 'down' | 'neutral';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend }) => (
  <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-slate-800 rounded-lg">
        {icon}
      </div>
      {trend !== 'neutral' && (
        <span className={`flex items-center text-[10px] font-bold ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
          {trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          12%
        </span>
      )}
    </div>
    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{label}</p>
    <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
  </div>
);

export default Dashboard;
