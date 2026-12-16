import { create } from 'zustand';
import type { Post } from '@models/api.types';

interface ComposeState {
    isOpen: boolean;
    lastCreated: Post | null;
    createdTick: number;
    open: () => void;
    close: () => void;
    publishCreated: (post: Post) => void;
}

export const useComposeStore = create<ComposeState>()((set) => ({
    isOpen: false,
    lastCreated: null,
    createdTick: 0,
    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false }),
    publishCreated: (post) =>
        set((state) => ({
            lastCreated: post,
            createdTick: state.createdTick + 1,
        })),
}));
