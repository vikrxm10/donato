import { create } from "zustand";

export interface UserState {
  id: string;
  email: string;
  name: string;
  role: "DONOR" | "NGO" | "BENEFICIARY" | "ADMIN";
  status: string;
}

export interface ChatMessage {
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
}

interface AppStore {
  // Auth State
  user: UserState | null;
  setUser: (user: UserState | null) => void;
  isLoadingUser: boolean;
  setIsLoadingUser: (loading: boolean) => void;

  // Checkout & Payout State
  checkoutCampaign: { id: string; title: string; target: number; raised: number; logo?: string } | null;
  checkoutAmount: number;
  isAnonymous: boolean;
  setCheckoutCampaign: (campaign: any | null) => void;
  setCheckoutAmount: (amount: number) => void;
  setIsAnonymous: (anon: boolean) => void;

  // AI Chat Bot
  isChatOpen: boolean;
  chatMessages: ChatMessage[];
  toggleChat: () => void;
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;

  // Global Toast Notifications
  toast: { message: string; type: "success" | "error" | "info" } | null;
  setToast: (toast: { message: string; type: "success" | "error" | "info" } | null) => void;

  // Theme support
  darkMode: boolean;
  toggleDarkMode: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  // Auth
  user: null,
  setUser: (user) => set({ user }),
  isLoadingUser: false,
  setIsLoadingUser: (loading) => set({ isLoadingUser: loading }),

  // Checkout
  checkoutCampaign: null,
  checkoutAmount: 1000,
  isAnonymous: false,
  setCheckoutCampaign: (campaign) => set({ checkoutCampaign: campaign }),
  setCheckoutAmount: (amount) => set({ checkoutAmount: amount }),
  setIsAnonymous: (isAnonymous) => set({ isAnonymous }),

  // Chat
  isChatOpen: false,
  chatMessages: [
    { sender: "bot", text: "Hi! How can I help you today? I can answer questions about donations, tax receipts (80G), platform fees, or trust scores.", timestamp: new Date() }
  ],
  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
  addChatMessage: (msg) => set((state) => ({ chatMessages: [...state.chatMessages, msg] })),
  clearChat: () => set({ chatMessages: [] }),

  // Toast
  toast: null,
  setToast: (toast) => {
    set({ toast });
    if (toast) {
      setTimeout(() => {
        set({ toast: null });
      }, 4000);
    }
  },

  // Theme
  darkMode: false,
  toggleDarkMode: () => set((state) => {
    const nextDark = !state.darkMode;
    if (typeof window !== "undefined") {
      if (nextDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
    return { darkMode: nextDark };
  }),
}));
