'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface CriticalModeState {
  isActive: boolean;
  criticalMachineId?: string;
  affectedMachineIds: string[];
  cascadingLevel: number; // 1-3: low to high cascade
}

interface CriticalModeContextType {
  state: CriticalModeState;
  setCriticalMode: (machineId: string, affected: string[], cascadeLevel: number) => void;
  clearCriticalMode: () => void;
}

const CriticalModeContext = createContext<CriticalModeContextType | undefined>(undefined);

export function CriticalModeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CriticalModeState>({
    isActive: false,
    affectedMachineIds: [],
    cascadingLevel: 0,
  });

  const setCriticalMode = (machineId: string, affected: string[], cascadeLevel: number) => {
    setState({
      isActive: true,
      criticalMachineId: machineId,
      affectedMachineIds: affected,
      cascadingLevel: cascadeLevel,
    });
  };

  const clearCriticalMode = () => {
    setState({
      isActive: false,
      criticalMachineId: undefined,
      affectedMachineIds: [],
      cascadingLevel: 0,
    });
  };

  return (
    <CriticalModeContext.Provider value={{ state, setCriticalMode, clearCriticalMode }}>
      {children}
    </CriticalModeContext.Provider>
  );
}

export function useCriticalMode() {
  const context = useContext(CriticalModeContext);
  if (!context) {
    throw new Error('useCriticalMode must be used within CriticalModeProvider');
  }
  return context;
}
