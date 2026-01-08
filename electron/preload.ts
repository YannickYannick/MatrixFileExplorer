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
    createFolderStructure: (basePath: string, folders: string[]) => Promise<void>;
    checkFolderEmpty: (dirPath: string) => Promise<boolean>;
    deleteFile: (filePath: string) => Promise<void>;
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

    /**
     * Create folder structure from preset
     * @param basePath - Directory where to create folders
     * @param folders - Array of folder names to create
     */
    createFolderStructure: (basePath: string, folders: string[]): Promise<void> =>
        ipcRenderer.invoke('create-folder-structure', basePath, folders),

    /**
     * Check if folder is empty (no subdirectories)
     * @param dirPath - Directory to check
     * @returns true if no subdirectories exist
     */
    checkFolderEmpty: (dirPath: string): Promise<boolean> =>
        ipcRenderer.invoke('check-folder-empty', dirPath),

    /**
     * Delete a file
     * @param filePath - Absolute path of the file to delete
     */
    deleteFile: (filePath: string): Promise<void> =>
        ipcRenderer.invoke('delete-file', filePath),
} as ElectronAPI);

// Log to verify the API was exposed
console.log('✅ Electron API exposed via contextBridge');
