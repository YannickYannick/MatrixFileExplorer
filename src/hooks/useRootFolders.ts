import { useAppStore } from '@/store/appStore';
import { useFileSystem } from '@/hooks/useFileSystem';
import type { RootFolder } from '@/types/electron';

type UseRootFoldersReturn = {
    rootFolders: RootFolder[];
    addNewRootFolder: () => Promise<void>;
    removeRootFolder: (id: string) => void;
};

/**
 * Custom hook for managing root folders
 */
export function useRootFolders(): UseRootFoldersReturn {
    const { rootFolders, addRootFolder, removeRootFolder } = useAppStore();
    const { selectFolder } = useFileSystem();

    const addNewRootFolder = async () => {
        const selectedPath = await selectFolder();
        if (selectedPath) {
            const folderName = selectedPath.split(/[/\\]/).pop() || 'Unknown';
            const newFolder: RootFolder = {
                id: crypto.randomUUID(),
                name: folderName,
                path: selectedPath,
                addedAt: new Date(),
            };
            addRootFolder(newFolder);
        }
    };

    return {
        rootFolders,
        addNewRootFolder,
        removeRootFolder,
    };
}
