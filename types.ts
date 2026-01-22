
export enum InstanceStatus {
  PROVISIONING = 'PROVISIONING',
  RUNNING = 'RUNNING',
  TERMINATING = 'TERMINATING',
  UNHEALTHY = 'UNHEALTHY'
}

export interface CloudInstance {
  id: string;
  name: string;
  ip: string;
  status: InstanceStatus;
  cpu: number;
  memory: number;
  requestsPerSecond: number;
  uptime: number;
  loadType: 'low' | 'medium' | 'high';
}

export interface MetricPoint {
  time: string;
  cpu: number;
  memory: number;
  rps: number;
  count: number;
}

export interface ScaleEvent {
  id: string;
  timestamp: Date;
  action: 'SCALE_UP' | 'SCALE_DOWN';
  reason: string;
  instanceId?: string;
}

export interface PipelineStep {
  name: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  logs: string[];
}

export interface FileNode {
  name: string;
  type: 'file' | 'folder';
  content?: string;
  children?: FileNode[];
}
