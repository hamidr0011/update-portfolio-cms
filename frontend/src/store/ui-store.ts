import { create } from "zustand";

interface UiState {
  adminSidebarOpen: boolean;
  toggleAdminSidebar: () => void;
  closeAdminSidebar: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  adminSidebarOpen: false,
  toggleAdminSidebar: () =>
    set((state) => ({ adminSidebarOpen: !state.adminSidebarOpen })),
  closeAdminSidebar: () => set({ adminSidebarOpen: false }),
}));
