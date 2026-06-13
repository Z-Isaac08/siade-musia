import { apiClient, rosClient } from './api-client';

export interface MoveCommand {
  linear_x: number;
  angular_z: number;
}

export interface RobotStatus {
  id: string;
  x: number;
  y: number;
  theta: number;
  battery: number;
  linearVel: number;
  angularVel: number;
}

export const robotService = {
  // Get robot status from backend API (relayed from ROS bridge)
  getStatus: async (robotId: string = 'musia_001'): Promise<RobotStatus> => {
    const { data } = await apiClient.get(`/robot/status/${robotId}`);
    return data.data;
  },

  // Get all robots status
  getAllStatus: async (): Promise<RobotStatus[]> => {
    const { data } = await apiClient.get('/robot/status');
    return data.data;
  },

  // Control commands
  move: async (cmd: MoveCommand) => {
    const { data } = await rosClient.post('/robot/move', cmd);
    return data;
  },

  stop: async () => {
    const { data } = await rosClient.post('/robot/stop');
    return data;
  },

  // SLAM operations
  startSlam: async () => {
    const { data } = await rosClient.post('/slam/start');
    return data;
  },

  stopSlam: async () => {
    const { data } = await rosClient.post('/slam/stop');
    return data;
  },

  saveMap: async () => {
    const { data } = await rosClient.post('/slam/save');
    return data;
  },
};
