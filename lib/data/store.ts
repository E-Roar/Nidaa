import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Complaint, Folder, Status } from './types';
import { SEED_COMPLAINTS } from './seed';

interface AppState {
  complaints: Complaint[];
  folders: Folder[];
  addComplaint: (complaint: Omit<Complaint, 'id' | 'createdAt'>) => void;
  updateComplaintStatus: (id: string, status: Status) => void;
  assignToFolder: (complaintId: string, folderId: string) => void;
  addFolder: (folder: Omit<Folder, 'id'>) => void;
  deleteComplaint: (id: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      complaints: SEED_COMPLAINTS,
      folders: [
        { id: "f1", name: "Urgent", color: "#ef4444" },
        { id: "f2", name: "En cours", color: "#3b82f6" },
        { id: "f3", name: "Résolu", color: "#10b981" },
      ],
      addComplaint: (complaintData) => set((state) => ({
        complaints: [
          ...state.complaints,
          {
            ...complaintData,
            id: `CHK-${Math.floor(1000 + Math.random() * 9000)}`,
            createdAt: new Date().toISOString(),
          }
        ]
      })),
      updateComplaintStatus: (id, status) => set((state) => ({
        complaints: state.complaints.map(c => c.id === id ? { ...c, status } : c)
      })),
      assignToFolder: (complaintId, folderId) => set((state) => ({
        complaints: state.complaints.map(c => c.id === complaintId ? { ...c, folderId } : c)
      })),
      addFolder: (folderData) => set((state) => ({
        folders: [
          ...state.folders,
          {
            ...folderData,
            id: `f${Math.floor(100 + Math.random() * 900)}`
          }
        ]
      })),
      deleteComplaint: (id) => set((state) => ({
        complaints: state.complaints.filter(c => c.id !== id)
      })),
    }),
    {
      name: 'nidaa-storage',
    }
  )
);
