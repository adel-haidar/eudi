export interface AgentAction {
  id: string;
  timestamp: string;
  thought: string;
  action: string;
  observation: string;
  status: 'thinking' | 'acting' | 'observing' | 'Yo done';
}

export interface AgentTask {
  id: string;
  description: string;
  status: 'running' | 'completed' | 'failed';
  actions: AgentAction[];
}
