import { useState, useEffect, useCallback } from 'react';
import { ConditionLevel } from './useBluetooth';

export interface SimulatedVitalData {
  heartRate: number;
  temperature: number;
  emg: number;
  eda: number;
  batteryLevel: number;
  seizureRisk: ConditionLevel;
  timestamp: Date;
}

interface SimulationState {
  isRunning: boolean;
  phase: 'safe' | 'warning' | 'danger' | 'recovery';
  progress: number; // 0-100 within current phase
}

const PHASE_DURATION = 10000; // 10 seconds per phase
const UPDATE_INTERVAL = 500; // Update every 500ms

// Define vital ranges for each phase
const vitalRanges = {
  safe: {
    heartRate: { min: 65, max: 75 },
    temperature: { min: 36.5, max: 37.0 },
    emg: { min: 10, max: 25 },
    eda: { min: 15, max: 30 },
  },
  warning: {
    heartRate: { min: 85, max: 100 },
    temperature: { min: 37.2, max: 37.8 },
    emg: { min: 35, max: 55 },
    eda: { min: 50, max: 70 },
  },
  danger: {
    heartRate: { min: 110, max: 130 },
    temperature: { min: 38.0, max: 38.8 },
    emg: { min: 70, max: 90 },
    eda: { min: 80, max: 95 },
  },
  recovery: {
    heartRate: { min: 70, max: 80 },
    temperature: { min: 36.8, max: 37.2 },
    emg: { min: 15, max: 30 },
    eda: { min: 20, max: 35 },
  },
};

const lerp = (start: number, end: number, t: number) => start + (end - start) * t;

const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

export const useSimulation = () => {
  const [state, setState] = useState<SimulationState>({
    isRunning: true, // Auto-start simulation
    phase: 'safe',
    progress: 0,
  });

  const [vitalData, setVitalData] = useState<SimulatedVitalData>({
    heartRate: 70,
    temperature: 36.8,
    emg: 20,
    eda: 25,
    batteryLevel: 85,
    seizureRisk: 'safe',
    timestamp: new Date(),
  });

  const getNextPhase = (current: SimulationState['phase']): SimulationState['phase'] => {
    switch (current) {
      case 'safe': return 'warning';
      case 'warning': return 'danger';
      case 'danger': return 'recovery';
      case 'recovery': return 'safe';
    }
  };

  const getConditionLevel = (phase: SimulationState['phase']): ConditionLevel => {
    if (phase === 'recovery') return 'safe';
    return phase;
  };

  const startSimulation = useCallback(() => {
    setState({
      isRunning: true,
      phase: 'safe',
      progress: 0,
    });
  }, []);

  const stopSimulation = useCallback(() => {
    setState({
      isRunning: false,
      phase: 'safe',
      progress: 0,
    });
    setVitalData({
      heartRate: 70,
      temperature: 36.8,
      emg: 20,
      eda: 25,
      batteryLevel: 85,
      seizureRisk: 'safe',
      timestamp: new Date(),
    });
  }, []);

  useEffect(() => {
    if (!state.isRunning) return;

    const interval = setInterval(() => {
      setState(prev => {
        const newProgress = prev.progress + (UPDATE_INTERVAL / PHASE_DURATION) * 100;
        
        if (newProgress >= 100) {
          return {
            ...prev,
            phase: getNextPhase(prev.phase),
            progress: 0,
          };
        }
        
        return {
          ...prev,
          progress: newProgress,
        };
      });
    }, UPDATE_INTERVAL);

    return () => clearInterval(interval);
  }, [state.isRunning]);

  // Update vital data based on phase and progress - smooth step-by-step progression
  useEffect(() => {
    if (!state.isRunning) return;

    const currentRange = vitalRanges[state.phase];
    const t = state.progress / 100; // Progress within current phase (0-1)
    
    // Smoothly interpolate from min to max within each phase
    // This creates step-by-step progression: safe (low) -> warning (medium) -> danger (high)
    setVitalData({
      heartRate: Math.round(lerp(
        currentRange.heartRate.min,
        currentRange.heartRate.max,
        t
      )),
      temperature: Number(lerp(
        currentRange.temperature.min,
        currentRange.temperature.max,
        t
      ).toFixed(1)),
      emg: Math.round(lerp(
        currentRange.emg.min,
        currentRange.emg.max,
        t
      )),
      eda: Math.round(lerp(
        currentRange.eda.min,
        currentRange.eda.max,
        t
      )),
      batteryLevel: Math.max(70, 85 - Math.floor(
        (state.phase === 'safe' ? 0 : 
         state.phase === 'warning' ? 5 : 
         state.phase === 'danger' ? 10 : 2) + 
        (t * 2)
      )),
      seizureRisk: getConditionLevel(state.phase),
      timestamp: new Date(),
    });
  }, [state.isRunning, state.phase, state.progress]);

  return {
    isRunning: state.isRunning,
    phase: state.phase,
    progress: state.progress,
    vitalData: state.isRunning ? vitalData : null,
    startSimulation,
    stopSimulation,
  };
};
