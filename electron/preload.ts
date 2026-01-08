import { contextBridge, ipcRenderer } from 'electron';

/**
 * Secure API exposed to the renderer process
 * This bridge ensures the renderer cannot directly access Node.js APIs
 */
export type ElectronAPI = {
    readDirectory: (path: string) => Promise<FileItem[]>;
    moveFile: (sourcePath: string, destPath: string) => Promise<void>;
    copyFile: (sourcePath: string, destPath: string) => Promise<void>;
    selectFolder: () => Promise<string | null>;
};

export type FileItem = {
    name: string;
    path: string;
    isDirectory: boolean;
    size: number;
    modifiedTime: Date;
    extension?: string;
};

contextBridge.exposeInMainWorld('electron', {
    /**
     * Read the contents of a directory
     * @param path - Absolute path to the directory
     * @returns Array of files and subdirectories
     */
    readDirectory: (path: string): Promise<FileItem[]> =>
        ipcRenderer.invoke('read-directory', path),

    /**
     * Move a file from source to destination
     * @param sourcePath - Absolute path of the file to move
     * @param destPath - Absolute path of the destination directory
     */
    moveFile: (sourcePath: string, destPath: string): Promise<void> =>
        ipcRenderer.invoke('move-file', sourcePath, destPath),

    /**
     * Copy a file from source to destination
     * @param sourcePath - Absolute path of the file to copy
     * @param destPath - Absolute path of the destination directory
     */
    copyFile: (sourcePath: string, destPath: string): Promise<void> =>
        ipcRenderer.invoke('copy-file', sourcePath, destPath),

    /**
     * Open a folder selection dialog
     * @returns Selected folder path or null if cancelled
     */
    selectFolder: (): Promise<string | null> =>
        ipcRenderer.invoke('select-folder'),
} as ElectronAPI);

// Log to verify the API was exposed
console.log('✅ Electron API exposed via contextBridge');
