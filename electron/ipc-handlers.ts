import { ipcMain, dialog } from 'electron';
import fs from 'fs/promises';
import path from 'path';
import type { FileItem } from './preload.js';

/**
 * Register all IPC handlers for file system operations
 */
export function registerIpcHandlers() {
    /**
     * Handler: Read directory contents
     * Returns files and subdirectories with metadata
     */
    ipcMain.handle('read-directory', async (_, dirPath: string): Promise<FileItem[]> => {
        try {
            // Validate path exists
            const stats = await fs.stat(dirPath);
            if (!stats.isDirectory()) {
                throw new Error(`Path is not a directory: ${dirPath}`);
            }

            // Read directory contents
            const entries = await fs.readdir(dirPath, { withFileTypes: true });

            // Get detailed information for each entry
            const items: FileItem[] = await Promise.all(
                entries.map(async (entry) => {
                    const fullPath = path.join(dirPath, entry.name);
                    try {
                        const itemStats = await fs.stat(fullPath);
                        return {
                            name: entry.name,
                            path: fullPath,
                            isDirectory: entry.isDirectory(),
                            size: itemStats.size,
                            modifiedTime: itemStats.mtime,
                            extension: entry.isFile() ? path.extname(entry.name) : undefined,
                        };
                    } catch (error) {
                        // Return partial info if stat fails (e.g., permission denied)
                        return {
                            name: entry.name,
                            path: fullPath,
                            isDirectory: entry.isDirectory(),
                            size: 0,
                            modifiedTime: new Date(),
                            extension: entry.isFile() ? path.extname(entry.name) : undefined,
                        };
                    }
                })
            );

            // Sort: directories first, then alphabetically
            return items.sort((a, b) => {
                if (a.isDirectory && !b.isDirectory) return -1;
                if (!a.isDirectory && b.isDirectory) return 1;
                return a.name.localeCompare(b.name);
            });
        } catch (error) {
            console.error('Error reading directory:', error);
            throw new Error(`Failed to read directory: ${error.message}`);
        }
    });

    /**
     * Handler: Move a file
     * Moves a file from source to destination directory
     * Auto-renames if file already exists (like copyFile)
     */
    ipcMain.handle(
        'move-file',
        async (_, sourcePath: string, destDirPath: string): Promise<void> => {
            try {
                // Validate source exists
                const sourceStats = await fs.stat(sourcePath);
                if (!sourceStats.isFile()) {
                    throw new Error('Source is not a file');
                }

                // Validate destination is a directory
                const destStats = await fs.stat(destDirPath);
                if (!destStats.isDirectory()) {
                    throw new Error('Destination is not a directory');
                }

                // Build destination file path
                const fileName = path.basename(sourcePath);
                let destPath = path.join(destDirPath, fileName);

                // If file exists, add (1), (2), etc. (same logic as copyFile)
                try {
                    await fs.access(destPath);
                    const ext = path.extname(fileName);
                    const baseName = path.basename(fileName, ext);
                    let counter = 1;

                    while (true) {
                        destPath = path.join(destDirPath, `${baseName} (${counter})${ext}`);
                        try {
                            await fs.access(destPath);
                            counter++;
                        } catch {
                            break; // File doesn't exist, use this name
                        }
                    }
                } catch (error) {
                    // File doesn't exist, proceed
                    if (error.code !== 'ENOENT') throw error;
                }

                // Move the file
                await fs.rename(sourcePath, destPath);
                console.log(`Moved file: ${sourcePath} → ${destPath}`);
            } catch (error) {
                console.error('Error moving file:', error);
                throw new Error(`Failed to move file: ${error.message}`);
            }
        }
    );

    /**
     * Handler: Copy file to a new location (for external drops)
     */
    ipcMain.handle(
        'copy-file',
        async (_, sourcePath: string, destDirPath: string): Promise<void> => {
            try {
                // Validate source exists
                const sourceStats = await fs.stat(sourcePath);
                if (!sourceStats.isFile()) {
                    throw new Error('Source is not a file');
                }

                // Validate destination is a directory
                const destStats = await fs.stat(destDirPath);
                if (!destStats.isDirectory()) {
                    throw new Error('Destination is not a directory');
                }

                // Build destination file path
                const fileName = path.basename(sourcePath);
                let destPath = path.join(destDirPath, fileName);

                // If file exists, add (1), (2),  etc.
                try {
                    await fs.access(destPath);
                    const ext = path.extname(fileName);
                    const baseName = path.basename(fileName, ext);
                    let counter = 1;

                    while (true) {
                        destPath = path.join(destDirPath, `${baseName} (${counter})${ext}`);
                        try {
                            await fs.access(destPath);
                            counter++;
                        } catch {
                            break; // File doesn't exist, use this name
                        }
                    }
                } catch (error) {
                    // File doesn't exist, proceed
                    if (error.code !== 'ENOENT') throw error;
                }

                // Copy the file
                await fs.copyFile(sourcePath, destPath);
                console.log(`Copied file: ${sourcePath} → ${destPath}`);
            } catch (error) {
                console.error('Error copying file:', error);
                throw new Error(`Failed to copy file: ${error.message}`);
            }
        }
    );

    /**
     * Handler: Open folder selection dialog
     */
    ipcMain.handle('select-folder', async (): Promise<string | null> => {
        try {
            const result = await dialog.showOpenDialog({
                properties: ['openDirectory'],
                title: 'Select a root folder',
            });

            if (result.canceled || result.filePaths.length === 0) {
                return null;
            }

            return result.filePaths[0];
        } catch (error) {
            console.error('Error selecting folder:', error);
            throw new Error(`Failed to select folder: ${error.message}`);
        }
    });

    /**
     * Handler: Create folder structure from preset
     * Idempotent: skips folders that already exist
     */
    ipcMain.handle(
        'create-folder-structure',
        async (_, basePath: string, folders: string[]): Promise<void> => {
            try {
                // Validate base path is a directory
                const baseStats = await fs.stat(basePath);
                if (!baseStats.isDirectory()) {
                    throw new Error('Base path is not a directory');
                }

                // Check for existing subdirectories
                const entries = await fs.readdir(basePath, { withFileTypes: true });
                const existingDirs = entries.filter(e => e.isDirectory()).map(e => e.name);

                if (existingDirs.length > 0) {
                    throw new Error(`Folder is not empty. Contains subdirectories: ${existingDirs.join(', ')}`);
                }

                // Create each folder (idempotent - skip if exists)
                for (const folderName of folders) {
                    const folderPath = path.join(basePath, folderName);
                    try {
                        await fs.mkdir(folderPath, { recursive: true });
                        console.log(`Created folder: ${folderPath}`);
                    } catch (error) {
                        // If folder already exists, skip (idempotence)
                        if (error.code !== 'EEXIST') {
                            throw error;
                        }
                        console.log(`Folder already exists, skipped: ${folderPath}`);
                    }
                }

                console.log(`✅ Structure deployed: ${folders.length} folders in ${basePath}`);
            } catch (error) {
                console.error('Error creating folder structure:', error);
                throw new Error(`Failed to create structure: ${error.message}`);
            }
        }
    );

    /**
     * Handler: Check if folder is empty (no subdirectories)
     * Files are allowed, only subdirectories count
     */
    ipcMain.handle(
        'check-folder-empty',
        async (_, dirPath: string): Promise<boolean> => {
            try {
                const stats = await fs.stat(dirPath);
                if (!stats.isDirectory()) {
                    return false;
                }

                const entries = await fs.readdir(dirPath, { withFileTypes: true });
                const hasSubdirectories = entries.some(e => e.isDirectory());

                return !hasSubdirectories; // Empty if no subdirectories
            } catch (error) {
                console.error('Error checking folder empty:', error);
                return false;
            }
        }
    );

    /**
     * Handler: Delete a file
     * Used for move operations on external files (copy then delete)
     */
    ipcMain.handle(
        'delete-file',
        async (_, filePath: string): Promise<void> => {
            try {
                const stats = await fs.stat(filePath);
                if (!stats.isFile()) {
                    throw new Error('Path is not a file');
                }

                await fs.unlink(filePath);
                console.log(`🗑️ Deleted file: ${filePath}`);
            } catch (error) {
                console.error('Error deleting file:', error);
                throw new Error(`Failed to delete file: ${error.message}`);
            }
        }
    );
}
