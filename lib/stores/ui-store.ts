import { create } from 'zustand';

function getTodayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

type ViewMode = 'week' | 'month';

interface UIState {
  selectedDate: string;
  viewMode: ViewMode;
  setSelectedDate: (date: string) => void;
  setViewMode: (mode: ViewMode) => void;
  goToToday: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedDate: getTodayISO(),
  viewMode: 'week',
  setSelectedDate: (date) => set({ selectedDate: date }),
  setViewMode: (mode) => set({ viewMode: mode }),
  goToToday: () => set({ selectedDate: getTodayISO() }),
}));
