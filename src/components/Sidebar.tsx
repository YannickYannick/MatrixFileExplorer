import { FolderPlus, Trash2, FolderOpen } from 'lucide-react';
import { useRootFolders } from '@/hooks/useRootFolders';
import { useAppStore } from '@/store/appStore';

/**
 * Sidebar component for managing and selecting root folders
 */
export function Sidebar() {
    const { rootFolders, addNewRootFolder, removeRootFolder } = useRootFolders();
    const { activeFolder, setActiveFolder } = useAppStore();

    return (
        <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col h-screen">
            {/* Header */}
            <div className="p-4 border-b border-gray-700">
                <h2 className="text-white font-bold text-lg mb-3">Root Folders</h2>
                <button
                    onClick={addNewRootFolder}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
                >
                    <FolderPlus size={18} />
                    <span>Add Folder</span>
                </button>
            </div>

            {/* Root folders list */}
            <div className="flex-1 overflow-y-auto">
                {rootFolders.length === 0 ? (
                    <div className="p-4 text-gray-400 text-sm text-center">
                        No root folders added yet. Click "Add Folder" to get started.
                    </div>
                ) : (
                    <div className="p-2">
                        {rootFolders.map((folder) => (
                            <div
                                key={folder.id}
                                className={`group flex items-center gap-2 p-3 mb-2 rounded cursor-pointer transition-colors ${activeFolder === folder.path
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                                    }`}
                                onClick={() => setActiveFolder(folder.path)}
                            >
                                <FolderOpen size={20} className="flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <div className="font-medium truncate">{folder.name}</div>
                                    <div className="text-xs opacity-75 truncate">{folder.path}</div>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (confirm(`Remove "${folder.name}" from root folders?`)) {
                                            removeRootFolder(folder.id);
                                        }
                                    }}
                                    className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer info */}
            <div className="p-4 border-t border-gray-700 text-xs text-gray-400">
                <div>MatrixFile Explorer v1.0.0</div>
                <div className="mt-1">Select a folder to explore</div>
            </div>
        </div>
    );
}
