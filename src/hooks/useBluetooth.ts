import { useState, useCallback, useRef, useEffect } from 'react';

// Replace these with your actual device UUIDs
const DEVICE_SERVICE_UUID = '0000180d-0000-1000-8000-00805f9b34fb'; // Replace with your service UUID
const DATA_CHARACTERISTIC_UUID = '00002a37-0000-1000-8000-00805f9b34fb'; // Replace with your characteristic UUID

export type ConditionLevel = 'safe' | 'warning' | 'danger';

export interface VitalData {
  heartRate: number;
  temperature: number;
  emg: number;
  eda: number;
  batteryLevel: number;
  seizureRisk: ConditionLevel;
  timestamp: Date;
}

export interface BluetoothState {
  isConnected: boolean;
  isConnecting: boolean;
  device: BluetoothDevice | null;
  error: string | null;
  vitalData: VitalData | null;
}

const defaultVitalData: VitalData = {
  heartRate: 0,
  temperature: 0,
  emg: 0,
  eda: 0,
  batteryLevel: 100,
  seizureRisk: 'safe',
  timestamp: new Date(),
};

export const useBluetooth = () => {
  const [state, setState] = useState<BluetoothState>({
    isConnected: false,
    isConnecting: false,
    device: null,
    error: null,
    vitalData: null,
  });

  const characteristicRef = useRef<BluetoothRemoteGATTCharacteristic | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check if Web Bluetooth is supported
  const isBluetoothSupported = useCallback(() => {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }, []);

  const parseSeizureRisk = (risk: string | number): ConditionLevel => {
    if (typeof risk === 'number') {
      if (risk >= 0.7) return 'danger';
      if (risk >= 0.4) return 'warning';
      return 'safe';
    }
    const normalized = String(risk).toLowerCase();
    if (normalized === 'danger' || normalized === 'alert' || normalized === 'high' || normalized === 'critical') return 'danger';
    if (normalized === 'warning' || normalized === 'medium' || normalized === 'caution' || normalized === 'unstable') return 'warning';
    return 'safe';
  };

  // Parse incoming JSON data from the device
  const parseDeviceData = useCallback((dataView: DataView): Partial<VitalData> => {
    try {
      const decoder = new TextDecoder('utf-8');
      const jsonString = decoder.decode(dataView.buffer);
      console.log('Received data:', jsonString);
      
      const data = JSON.parse(jsonString);
      
      // Map your device's JSON fields to VitalData
      // Adjust these field names based on your device's actual JSON structure
      return {
        heartRate: data.hr ?? data.heartRate ?? data.heart_rate ?? 0,
        temperature: data.temp ?? data.temperature ?? data.body_temp ?? 0,
        emg: data.emg ?? data.muscle ?? data.muscleActivity ?? 0,
        eda: data.eda ?? data.stress ?? data.stressLevel ?? 0,
        batteryLevel: data.battery ?? data.batteryLevel ?? data.batt ?? 100,
        seizureRisk: parseSeizureRisk(data.risk ?? data.seizureRisk ?? data.condition ?? data.alert ?? 'safe'),
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('Error parsing device data:', error);
      return {};
    }
  }, []);

  // Handle incoming data notifications
  const handleCharacteristicValueChanged = useCallback((event: Event) => {
    const characteristic = event.target as BluetoothRemoteGATTCharacteristic;
    if (characteristic.value) {
      const parsedData = parseDeviceData(characteristic.value);
      
      setState(prev => ({
        ...prev,
        vitalData: {
          ...defaultVitalData,
          ...prev.vitalData,
          ...parsedData,
        },
      }));
    }
  }, [parseDeviceData]);

  const connectToGATT = useCallback(async (device: BluetoothDevice) => {
    try {
      console.log('Connecting to GATT server...');
      const server = await device.gatt?.connect();
      
      if (!server) {
        throw new Error('Failed to connect to GATT server');
      }

      console.log('Getting primary service...');
      const service = await server.getPrimaryService(DEVICE_SERVICE_UUID);
      
      console.log('Getting characteristic...');
      const characteristic = await service.getCharacteristic(DATA_CHARACTERISTIC_UUID);
      
      // Start notifications
      console.log('Starting notifications...');
      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', handleCharacteristicValueChanged);
      
      characteristicRef.current = characteristic;

      setState(prev => ({
        ...prev,
        isConnected: true,
        isConnecting: false,
        device,
        error: null,
      }));

      console.log('Successfully connected to device');
    } catch (error) {
      console.error('GATT connection error:', error);
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error.message : 'Failed to connect to device services',
      }));
    }
  }, [handleCharacteristicValueChanged]);

  // Connect to the Bluetooth device
  const connect = useCallback(async () => {
    if (!isBluetoothSupported()) {
      setState(prev => ({
        ...prev,
        error: 'Bluetooth is not supported on this device/browser. Please use Chrome on Android or a compatible browser.',
      }));
      return false;
    }

    setState(prev => ({ ...prev, isConnecting: true, error: null }));

    try {
      console.log('Requesting Bluetooth device...');
      
      // @ts-ignore - Web Bluetooth API
      const device = await navigator.bluetooth.requestDevice({
        filters: [
          { services: [DEVICE_SERVICE_UUID] },
        ],
        optionalServices: [DEVICE_SERVICE_UUID, 'battery_service'],
        // Fallback: accept any device
        // acceptAllDevices: true,
      });

      console.log('Device selected:', device.name);

      // Set up disconnect listener
      device.addEventListener('gattserverdisconnected', () => {
        console.log('Device disconnected');
        setState(prev => ({
          ...prev,
          isConnected: false,
          error: 'Device disconnected',
        }));
        characteristicRef.current = null;
        
        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          if (device.gatt) {
            console.log('Attempting to reconnect...');
            connectToGATT(device);
          }
        }, 3000);
      });

      await connectToGATT(device);
      return true;
    } catch (error) {
      console.error('Bluetooth connection error:', error);
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error.message : 'Failed to connect',
      }));
      return false;
    }
  }, [isBluetoothSupported, connectToGATT]);

  // Disconnect from the device
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    if (characteristicRef.current) {
      characteristicRef.current.removeEventListener(
        'characteristicvaluechanged',
        handleCharacteristicValueChanged
      );
      characteristicRef.current = null;
    }

    if (state.device?.gatt?.connected) {
      state.device.gatt.disconnect();
    }

    setState({
      isConnected: false,
      isConnecting: false,
      device: null,
      error: null,
      vitalData: null,
    });
  }, [state.device, handleCharacteristicValueChanged]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  return {
    ...state,
    connect,
    disconnect,
    isBluetoothSupported: isBluetoothSupported(),
  };
};
