/**
 * Type definitions for Smart Matrix Deployer module
 */

export type ViewMode = 'explorer' | 'matrix';

export type Preset = {
    id: string;
    name: string;
    description?: string;
    folders: string[]; // Ordered list of folder names
    icon?: string; // Optional emoji or icon name
    color?: string; // Optional color for visual distinction
    createdAt: Date;
    updatedAt: Date;
};

export type MatrixSettings = {
    viewMode: ViewMode;
    activePresetId: string | null;
    showAllFolders: boolean; // Toggle to show non-preset folders
};
