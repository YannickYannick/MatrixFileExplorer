import { useState, useCallback, useEffect } from 'react';
import type { FileItem } from '@/types/electron';

type UseFileSystemReturn = {
    readDirectory: (path: string) => Promise<FileItem[]>;
    moveFile: (sourcePath: string, destPath: string) => Promise<void>;
    copyFile: (sourcePath: string, destPath: string) => Promise<void>;
    selectFolder: () => Promise<string | null>;
    isLoading: boolean;
    error: Error | null;
    isElectronAvailable: boolean;
};

/**
 * Custom hook for interacting with the file system via Electron IPC
 * Provides error handling and loading states
 */
export function useFileSystem(): UseFileSystemReturn {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [isElectronAvailable, setIsElectronAvailable] = useState(false);

    // Check if Electron API is available
    useEffect(() => {
        const available = typeof window !== 'undefined' && typeof window.electron !== 'undefined';
        setIsElectronAvailable(available);

        if (!available) {
            console.error('❌ Electron API not available! window.electron is undefined.');
            console.log('This usually means the preload script was not loaded correctly.');
        } else {
            console.log('✅ Electron API is available:', Object.keys(window.electron));
        }
    }, []);

    const readDirectory = useCallback(async (path: string): Promise<FileItem[]> => {
        if (!window.electron) {
            throw new Error('Electron API not available');
        }

        setIsLoading(true);
        setError(null);
        try {
            const items = await window.electron.readDirectory(path);
            return items;
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to read directory');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const moveFile = useCallback(async (sourcePath: string, destPath: string): Promise<void> => {
        if (!window.electron) {
            throw new Error('Electron API not available');
        }

        setIsLoading(true);
        setError(null);
        try {
            await window.electron.moveFile(sourcePath, destPath);
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to move file');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const copyFile = useCallback(async (sourcePath: string, destPath: string): Promise<void> => {
        if (!window.electron) {
            throw new Error('Electron API not available');
        }

        setIsLoading(true);
        setError(null);
        try {
            await window.electron.copyFile(sourcePath, destPath);
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to copy file');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const selectFolder = useCallback(async (): Promise<string | null> => {
        if (!window.electron) {
            throw new Error('Electron API not available');
        }

        setIsLoading(true);
        setError(null);
        try {
            const path = await window.electron.selectFolder();
            return path;
        } catch (err) {
            const error = err instanceof Error ? err : new Error('Failed to select folder');
            setError(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        readDirectory,
        moveFile,
        copyFile,
        selectFolder,
        isLoading,
        error,
        isElectronAvailable,
    };
}
