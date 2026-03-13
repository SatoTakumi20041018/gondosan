'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Equipment, InspectionRecord, FailureRecord, ReplacementPrediction } from './types';
import { equipment as initialEquipment, inspectionRecords as initialInspections, failureRecords as initialFailures } from './mock-data';
import { getAllPredictions } from './prediction';

interface Store {
  equipment: Equipment[];
  inspections: InspectionRecord[];
  failures: FailureRecord[];
  predictions: ReplacementPrediction[];
  selectedFloor: number;
  setSelectedFloor: (floor: number) => void;
  selectedEquipmentId: string | null;
  setSelectedEquipmentId: (id: string | null) => void;
  addInspection: (record: InspectionRecord) => void;
  getEquipmentInspections: (equipmentId: string) => InspectionRecord[];
  getEquipmentFailures: (equipmentId: string) => FailureRecord[];
  getEquipmentPrediction: (equipmentId: string) => ReplacementPrediction | undefined;
  refreshPredictions: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [equipmentList] = useState<Equipment[]>(initialEquipment);
  const [inspections, setInspections] = useState<InspectionRecord[]>(initialInspections);
  const [failures] = useState<FailureRecord[]>(initialFailures);
  const [predictions, setPredictions] = useState<ReplacementPrediction[]>(
    () => getAllPredictions(initialEquipment, initialInspections, initialFailures)
  );
  const [selectedFloor, setSelectedFloor] = useState(1);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(null);

  const addInspection = useCallback((record: InspectionRecord) => {
    setInspections(prev => {
      const next = [...prev, record];
      setPredictions(getAllPredictions(equipmentList, next, failures));
      return next;
    });
  }, [equipmentList, failures]);

  const getEquipmentInspections = useCallback(
    (equipmentId: string) =>
      inspections
        .filter(i => i.equipmentId === equipmentId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [inspections]
  );

  const getEquipmentFailures = useCallback(
    (equipmentId: string) =>
      failures
        .filter(f => f.equipmentId === equipmentId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [failures]
  );

  const getEquipmentPrediction = useCallback(
    (equipmentId: string) => predictions.find(p => p.equipmentId === equipmentId),
    [predictions]
  );

  const refreshPredictions = useCallback(() => {
    setPredictions(getAllPredictions(equipmentList, inspections, failures));
  }, [equipmentList, inspections, failures]);

  return (
    <StoreContext.Provider value={{
      equipment: equipmentList, inspections, failures, predictions,
      selectedFloor, setSelectedFloor, selectedEquipmentId, setSelectedEquipmentId,
      addInspection, getEquipmentInspections, getEquipmentFailures,
      getEquipmentPrediction, refreshPredictions,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
