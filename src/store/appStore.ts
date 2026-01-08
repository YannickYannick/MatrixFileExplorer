import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RootFolder } from '@/types/electron';

type AppState = {
    rootFolders: RootFolder[];
    activeFolder: string | null;
    maxDepth: number;
    refreshTrigger: number;
    expandedFolders: Set<string>; // Track which folders are expanded
    addRootFolder: (folder: RootFolder) => void;
    removeRootFolder: (id: string) => void;
    setActiveFolder: (path: string | null) => void;
    setMaxDepth: (depth: number) => void;
    triggerRefresh: () => void;
    toggleFolderExpanded: (path: string) => void;
    setFolderExpanded: (path: string, expanded: boolean) => void;
};

/**
 * Global application state using Zustand
 * Persisted to localStorage
 */
export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            rootFolders: [],
            activeFolder: null,
            maxDepth: 3,
            refreshTrigger: 0,
            expandedFolders: new Set<string>(),

            addRootFolder: (folder) =>
                set((state) => ({
                    rootFolders: [...state.rootFolders, folder],
                })),

            removeRootFolder: (id) =>
                set((state) => ({
                    rootFolders: state.rootFolders.filter((f) => f.id !== id),
                    activeFolder: state.rootFolders.find((f) => f.id === id)?.path === state.activeFolder
                        ? null
                        : state.activeFolder,
                })),

            setActiveFolder: (path) =>
                set({ activeFolder: path }),

            setMaxDepth: (depth) =>
                set({ maxDepth: Math.max(1, Math.min(depth, 10)) }),

            triggerRefresh: () =>
                set({ refreshTrigger: Date.now() }),

            toggleFolderExpanded: (path) =>
                set((state) => {
                    const newExpanded = new Set(state.expandedFolders);
                    if (newExpanded.has(path)) {
                        newExpanded.delete(path);
                    } else {
                        newExpanded.add(path);
                    }
                    return { expandedFolders: newExpanded };
                }),

            setFolderExpanded: (path, expanded) =>
                set((state) => {
                    const newExpanded = new Set(state.expandedFolders);
                    if (expanded) {
                        newExpanded.add(path);
                    } else {
                        newExpanded.delete(path);
                    }
                    return { expandedFolders: newExpanded };
                }),
        }),
        {
            name: 'matrix-file-explorer-storage',
            // Custom serialization for Set
            partialize: (state) => ({
                ...state,
                expandedFolders: Array.from(state.expandedFolders),
            }),
            // @ts-ignore - Zustand typing issue with Set
            merge: (persistedState: any, currentState) => ({
                ...currentState,
                ...persistedState,
                expandedFolders: new Set(persistedState?.expandedFolders || []),
            }),
        }
    )
);
