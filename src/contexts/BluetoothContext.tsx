import React, { createContext, useContext, ReactNode } from 'react';
import { useBluetooth, BluetoothState, VitalData } from '@/hooks/useBluetooth';

interface BluetoothContextType extends BluetoothState {
  connect: () => Promise<boolean>;
  disconnect: () => void;
  isBluetoothSupported: boolean;
}

const BluetoothContext = createContext<BluetoothContextType | undefined>(undefined);

export const BluetoothProvider = ({ children }: { children: ReactNode }) => {
  const bluetooth = useBluetooth();

  return (
    <BluetoothContext.Provider value={bluetooth}>
      {children}
    </BluetoothContext.Provider>
  );
};

export const useBluetoothContext = () => {
  const context = useContext(BluetoothContext);
  if (context === undefined) {
    throw new Error('useBluetoothContext must be used within a BluetoothProvider');
  }
  return context;
};

export type { VitalData };
