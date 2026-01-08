import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RootFolder } from '@/types/electron';
import type { Preset, ViewMode } from '@/types/preset';

// Default presets for common use cases
const DEFAULT_PRESETS: Preset[] = [
    {
        id: 'appel-offre',
        name: 'Appel d\'offre',
        description: 'Structure standard pour les appels d\'offres',
        folders: ['Plans', 'RFQ', 'Devis', 'Technique'],
        icon: '📋',
        color: '#3b82f6',
        createdAt: new Date(),
        updatedAt: new Date(),
    },
    {
        id: 'projet-standard',
        name: 'Projet Standard',
        description: 'Structure de projet logiciel classique',
        folders: ['Documentation', 'Sources', 'Tests', 'Build'],
        icon: '🚀',
        color: '#10b981',
        createdAt: new Date(),
        updatedAt: new Date(),
    },
    {
        id: 'documentation',
        name: 'Documentation',
        description: 'Organisation documentaire',
        folders: ['Manuels', 'Guides', 'Références', 'Archives'],
        icon: '📚',
        color: '#8b5cf6',
        createdAt: new Date(),
        updatedAt: new Date(),
    },
];

type AppState = {
    // Existing state
    rootFolders: RootFolder[];
    activeFolder: string | null;
    maxDepth: number;
    refreshTrigger: number;
    expandedFolders: Set<string>;

    // Matrix Deployer state
    viewMode: ViewMode;
    presets: Preset[];
    activePresetId: string | null;
    showAllFolders: boolean;

    // Existing actions
    addRootFolder: (folder: RootFolder) => void;
    removeRootFolder: (id: string) => void;
    setActiveFolder: (path: string | null) => void;
    setMaxDepth: (depth: number) => void;
    triggerRefresh: () => void;
    toggleFolderExpanded: (path: string) => void;
    setFolderExpanded: (path: string, expanded: boolean) => void;

    // Matrix Deployer actions
    setViewMode: (mode: ViewMode) => void;
    addPreset: (preset: Omit<Preset, 'createdAt' | 'updatedAt'>) => void;
    updatePreset: (id: string, preset: Partial<Omit<Preset, 'id' | 'createdAt' | 'updatedAt'>>) => void;
    deletePreset: (id: string) => void;
    setActivePreset: (id: string | null) => void;
    toggleShowAllFolders: () => void;
    resetToDefaultPresets: () => void;
};

/**
 * Global application state using Zustand
 * Persisted to localStorage
 */
export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            // Existing state
            rootFolders: [],
            activeFolder: null,
            maxDepth: 3,
            refreshTrigger: 0,
            expandedFolders: new Set<string>(),

            // Matrix Deployer initial state
            viewMode: 'explorer',
            presets: DEFAULT_PRESETS,
            activePresetId: null,
            showAllFolders: false,

            // Existing actions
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

            // Matrix Deployer actions
            setViewMode: (mode) =>
                set({ viewMode: mode }),

            addPreset: (preset) =>
                set((state) => ({
                    presets: [
                        ...state.presets,
                        {
                            ...preset,
                            createdAt: new Date(),
                            updatedAt: new Date(),
                        },
                    ],
                })),

            updatePreset: (id, updates) =>
                set((state) => ({
                    presets: state.presets.map((p) =>
                        p.id === id
                            ? { ...p, ...updates, updatedAt: new Date() }
                            : p
                    ),
                })),

            deletePreset: (id) =>
                set((state) => ({
                    presets: state.presets.filter((p) => p.id !== id),
                    activePresetId: state.activePresetId === id ? null : state.activePresetId,
                })),

            setActivePreset: (id) =>
                set({ activePresetId: id }),

            toggleShowAllFolders: () =>
                set((state) => ({ showAllFolders: !state.showAllFolders })),

            resetToDefaultPresets: () =>
                set({ presets: DEFAULT_PRESETS }),
        }),
        {
            name: 'matrix-file-explorer-storage',
            // Custom serialization for Set and Date
            partialize: (state) => ({
                ...state,
                expandedFolders: Array.from(state.expandedFolders),
                presets: state.presets.map(p => ({
                    ...p,
                    createdAt: p.createdAt.toISOString(),
                    updatedAt: p.updatedAt.toISOString(),
                })),
            }),
            // @ts-ignore - Zustand typing issue with Set and Date
            merge: (persistedState: any, currentState) => ({
                ...currentState,
                ...persistedState,
                expandedFolders: new Set(persistedState?.expandedFolders || []),
                presets: (persistedState?.presets || DEFAULT_PRESETS).map((p: any) => ({
                    ...p,
                    createdAt: new Date(p.createdAt),
                    updatedAt: new Date(p.updatedAt),
                })),
            }),
        }
    )
);
