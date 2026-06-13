import React, { createContext, useContext, useEffect, useState } from 'react';
import * as ROSLIB from 'roslib';

interface RosbridgeContextType {
  ros: ROSLIB.Ros | null;
  isConnected: boolean;
  odom: any;
  battery: number | null;
}

const RosbridgeContext = createContext<RosbridgeContextType>({
  ros: null,
  isConnected: false,
  odom: null,
  battery: null,
});

export const RosbridgeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ros, setRos] = useState<ROSLIB.Ros | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [odom, setOdom] = useState(null);
  const [battery, setBattery] = useState<number | null>(null);

  useEffect(() => {
    // Connect to FastAPI ROS Bridge (rosbridge websocket port usually 9090)
    // Adjust IP if connecting to physical robot
    const rosUrl = 'ws://localhost:9090'; 
    const rosInstance = new ROSLIB.Ros({ url: rosUrl });

    rosInstance.on('connection', () => {
      console.log('✅ [Rosbridge] Connected to ROS Web Socket');
      setIsConnected(true);
    });

    rosInstance.on('error', (error) => {
      console.error('❌ [Rosbridge] Error connecting to websocket:', error);
      setIsConnected(false);
    });

    rosInstance.on('close', () => {
      console.warn('🛑 [Rosbridge] Connection closed');
      setIsConnected(false);
    });

    // Subscribe to Odometry
    const odomListener = new ROSLIB.Topic({
      ros: rosInstance,
      name: '/odom',
      messageType: 'nav_msgs/Odometry'
    });

    odomListener.subscribe((message: any) => {
      setOdom(message.pose.pose);
    });

    // Subscribe to Battery
    const batteryListener = new ROSLIB.Topic({
      ros: rosInstance,
      name: '/battery',
      messageType: 'std_msgs/Float32'
    });

    batteryListener.subscribe((message: any) => {
      setBattery(message.data);
    });

    setRos(rosInstance);

    return () => {
      odomListener.unsubscribe();
      batteryListener.unsubscribe();
      rosInstance.close();
    };
  }, []);

  return (
    <RosbridgeContext.Provider value={{ ros, isConnected, odom, battery }}>
      {children}
    </RosbridgeContext.Provider>
  );
};

export const useRosbridge = () => useContext(RosbridgeContext);
