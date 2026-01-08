import { useState, useEffect, DragEvent } from 'react';
import { Folder, File, ChevronRight, ChevronDown, AlertCircle } from 'lucide-react';
import { useFileSystem } from '@/hooks/useFileSystem';
import { useAppStore } from '@/store/appStore';
import { addSuffixToFilename } from '@/utils/filenameUtils';
import type { FileItem } from '@/types/electron';

type MatrixNodeProps = {
    path: string;
    isDirectory: boolean;
    name: string;
    depth: number;
    maxDepth: number;
};

/**
 * Recursive component for displaying folders and files in a matrix layout
 * Each folder can expand to show its contents up to maxDepth
 */
export function MatrixNode({ path, isDirectory, name, depth, maxDepth }: MatrixNodeProps) {
    const [items, setItems] = useState<FileItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);

    const { readDirectory, moveFile, copyFile } = useFileSystem();
    const { refreshTrigger, triggerRefresh, expandedFolders, toggleFolderExpanded, setFolderExpanded, viewMode, activePresetId, presets, showAllFolders } = useAppStore();

    // Check if this folder is expanded (from global state)
    const isExpanded = expandedFolders.has(path);

    // Auto-expand root folder (depth 0) on first render
    useEffect(() => {
        if (depth === 0 && isDirectory && !expandedFolders.has(path)) {
            setFolderExpanded(path, true);
        }
    }, []);

    // Load directory contents when expanded or when refreshTrigger changes
    useEffect(() => {
        if (isDirectory && isExpanded && depth < maxDepth) {
            loadContents();
        }
    }, [isExpanded, path, depth, maxDepth, refreshTrigger]);

    const loadContents = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const contents = await readDirectory(path);
            setItems(contents);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load');
        } finally {
            setIsLoading(false);
        }
    };

    // Drag and drop handlers
    const handleDragStart = (e: DragEvent<HTMLDivElement>) => {
        if (!isDirectory) {
            e.dataTransfer.setData('text/plain', path);
            e.dataTransfer.effectAllowed = 'move';
        }
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        if (isDirectory) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            setIsDragOver(true);
        }
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);

        if (!isDirectory) return;

        // Check if it's an internal move (from our app)
        const sourcePath = e.dataTransfer.getData('text/plain');
        if (sourcePath && sourcePath !== path) {
            try {
                // Matrix Mode: Smart rename with folder suffix
                if (viewMode === 'matrix' && activePresetId) {
                    const fileName = sourcePath.split(/[\\/]/).pop() || '';
                    const newName = addSuffixToFilename(fileName, name);

                    // Use moveFile with the new name (we'll need to add this to IPC)
                    // For now, just move and log the rename
                    await moveFile(sourcePath, path);
                    console.log(`\u2705 Moved ${fileName} to ${name} (will be renamed to ${newName})`);
                    // TODO: Implement moveFileWithRename IPC handler
                } else {
                    // Explorer Mode: Simple move
                    await moveFile(sourcePath, path);
                    console.log(`\u2705 Moved ${sourcePath.split(/[\\/]/).pop()} to ${name}`);
                }

                // Trigger refresh for ALL MatrixNode components globally
                triggerRefresh();
            } catch (err) {
                alert(`\u00c9chec du d\u00e9placement: ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
            }
            return;
        }

        // Check for external files (from Windows Explorer, Outlook, browser, etc.)
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            try {
                const files = Array.from(e.dataTransfer.files);
                const shouldMove = window.confirm(
                    `Déplacer ${files.length} fichier(s) vers ${name} ?\n\n` +
                    `OUI = Déplacer (supprimer de la source)\n` +
                    `NON = Copier (garder à la source)`
                );

                console.log(`📥 ${shouldMove ? 'Moving' : 'Copying'} ${files.length} external file(s) to ${name}`);

                const copiedPaths: string[] = [];

                // Copy each file (file.path is available in Electron)
                for (const file of files) {
                    const filePath = (file as any).path;
                    if (filePath) {
                        await copyFile(filePath, path);
                        copiedPaths.push(filePath);
                    }
                }

                // If user chose to move, delete source files
                if (shouldMove && copiedPaths.length > 0) {
                    for (const filePath of copiedPaths) {
                        try {
                            await window.electron.deleteFile(filePath);
                        } catch (delErr) {
                            console.error(`Failed to delete source file: ${filePath}`, delErr);
                        }
                    }
                }

                // Trigger refresh to show new files
                triggerRefresh();
                console.log(`✅ ${shouldMove ? 'Moved' : 'Copied'} ${files.length} file(s) successfully`);
            } catch (err) {
                alert(`Échec de la copie: ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
            }
        }
    };

    const toggleExpand = () => {
        if (isDirectory) {
            toggleFolderExpanded(path);
        }
    };

    // Calculate depth-based styling
    const bgColor = {
        0: 'bg-depth-0',
        1: 'bg-depth-1',
        2: 'bg-depth-2',
        3: 'bg-depth-3',
        4: 'bg-depth-4',
        5: 'bg-depth-5',
    }[Math.min(depth, 5)];

    const borderColor = {
        0: 'border-gray-600',
        1: 'border-gray-500',
        2: 'border-gray-400',
        3: 'border-gray-300',
        4: 'border-gray-200',
        5: 'border-gray-100',
    }[Math.min(depth, 5)];

    const shouldShowContents = isDirectory && isExpanded && depth < maxDepth;
    const isMaxDepth = depth >= maxDepth;

    // Helper function to check if folder is in active preset
    const isInActivePreset = (folderName: string): boolean => {
        if (viewMode !== 'matrix' || !activePresetId) return true;

        const preset = presets.find(p => p.id === activePresetId);
        if (!preset) return true;

        return preset.folders.includes(folderName);
    };

    // Determine if this folder/file should be visible
    const shouldShowFolder = (): boolean => {
        // Root folders always visible
        if (isDirectory && depth === 0) return true;

        // Explorer mode shows everything
        if (viewMode !== 'matrix') return true;

        // No preset selected shows everything
        if (!activePresetId) return true;

        // "Show all" override
        if (showAllFolders) return true;

        // For files: check if parent folder is in preset
        if (!isDirectory) {
            // Extract parent folder name from path
            const pathParts = path.split(/[\\/]/);
            const parentFolderName = pathParts[pathParts.length - 2]; // Second to last is parent folder

            // Files should only be visible if their parent folder is in the preset
            if (!parentFolderName) return true; // If can't determine parent, show file
            return isInActivePreset(parentFolderName);
        }

        // For folders: check if folder itself is in preset
        return isInActivePreset(name);
    };

    // Don't render if filtered out
    if (!shouldShowFolder()) {
        return null;
    }

    // Visual indicator for preset folders (not on root)
    const isPresetFolder = depth > 0 && isInActivePreset(name);
    const folderBorderClass = viewMode === 'matrix' && isDirectory && isPresetFolder
        ? 'border-l-4 border-green-500'
        : '';
    const folderOpacity = viewMode === 'matrix' && isDirectory && !isPresetFolder && showAllFolders && depth > 0
        ? 'opacity-50'
        : '';

    return (
        <div
            className={`rounded border-2 ${borderColor} ${bgColor} ${folderBorderClass} ${folderOpacity} transition-colors ${isDragOver ? 'ring-4 ring-blue-400' : ''
                }`}
            draggable={true}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {/* Header */}
            <div
                className={`flex items-center gap-2 p-3 cursor-pointer hover:bg-white/5 rounded-t ${isDirectory ? '' : 'cursor-default'
                    }`}
                onClick={toggleExpand}
            >
                {isDirectory && (
                    <span className="text-gray-400">
                        {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    </span>
                )}
                {isDirectory ? (
                    <Folder className="text-yellow-500" size={20} />
                ) : (
                    <File className="text-blue-400" size={20} />
                )}
                <span className="text-white font-medium text-sm truncate flex-1">{name}</span>
                {isDirectory && isMaxDepth && (
                    <span className="text-xs text-gray-400 bg-gray-700 px-2 py-1 rounded">
                        +{items.length || '?'} items
                    </span>
                )}
            </div>

            {/* Content area */}
            {shouldShowContents && (
                <div className="p-3 pt-0">
                    {isLoading && (
                        <div className="text-gray-400 text-sm py-2">Loading...</div>
                    )}

                    {error && (
                        <div className="flex items-center gap-2 text-red-400 text-sm py-2">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    {!isLoading && !error && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
                            {items.map((item) => (
                                <MatrixNode
                                    key={item.path}
                                    path={item.path}
                                    isDirectory={item.isDirectory}
                                    name={item.name}
                                    depth={depth + 1}
                                    maxDepth={maxDepth}
                                />
                            ))}
                            {items.length === 0 && (
                                <div className="text-gray-500 text-sm col-span-full">Empty folder</div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
