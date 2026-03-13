'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CallCenter, CallAgent, Inquiry, RealEstateProject, InquiryStatus } from './callcenter-types';
import { centers as initialCenters, agents as initialAgents, inquiries as initialInquiries, projects as initialProjects } from './callcenter-data';

interface CallCenterStore {
  centers: CallCenter[];
  agents: CallAgent[];
  inquiries: Inquiry[];
  projects: RealEstateProject[];
  selectedCenter: string | null;
  setSelectedCenter: (centerId: string | null) => void;
  addInquiry: (inquiry: Inquiry) => void;
  updateInquiryStatus: (inquiryId: string, status: InquiryStatus) => void;
}

const CallCenterStoreContext = createContext<CallCenterStore | null>(null);

export function CallCenterStoreProvider({ children }: { children: ReactNode }) {
  const [centers] = useState<CallCenter[]>(initialCenters);
  const [agentsList] = useState<CallAgent[]>(initialAgents);
  const [inquiriesList, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [projectsList] = useState<RealEstateProject[]>(initialProjects);
  const [selectedCenter, setSelectedCenter] = useState<string | null>(null);

  const addInquiry = useCallback((inquiry: Inquiry) => {
    setInquiries(prev => [inquiry, ...prev]);
  }, []);

  const updateInquiryStatus = useCallback((inquiryId: string, status: InquiryStatus) => {
    setInquiries(prev =>
      prev.map(inq =>
        inq.id === inquiryId
          ? { ...inq, status, updatedAt: new Date().toISOString() }
          : inq
      )
    );
  }, []);

  return (
    <CallCenterStoreContext.Provider value={{
      centers,
      agents: agentsList,
      inquiries: inquiriesList,
      projects: projectsList,
      selectedCenter,
      setSelectedCenter,
      addInquiry,
      updateInquiryStatus,
    }}>
      {children}
    </CallCenterStoreContext.Provider>
  );
}

export function useCallCenterStore() {
  const ctx = useContext(CallCenterStoreContext);
  if (!ctx) throw new Error('useCallCenterStore must be used within CallCenterStoreProvider');
  return ctx;
}
