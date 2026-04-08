import { create } from 'zustand'

export type SidebarTab = 'agents' | 'market'

interface SidebarState {
  isOpen: boolean
  activeTab: SidebarTab
  toggle: () => void
  setOpen: (open: boolean) => void
  setActiveTab: (tab: SidebarTab) => void
}

export const useSidebarStore = create<SidebarState>((set) => ({
  isOpen: true,
  activeTab: 'agents',
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
  setOpen: (open) => set({ isOpen: open }),
  setActiveTab: (tab) => set({ activeTab: tab }),
}))
