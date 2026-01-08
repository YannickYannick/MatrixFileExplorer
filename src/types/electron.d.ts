import type { ElectronAPI } from '../../electron/preload';

declare global {
    interface Window {
        electron: ElectronAPI;
    }
}

export type FileItem = {
    name: string;
    path: string;
    isDirectory: boolean;
    size: number;
    modifiedTime: Date;
    extension?: string;
};

export type RootFolder = {
    id: string;
    name: string;
    path: string;
    addedAt: Date;
};
