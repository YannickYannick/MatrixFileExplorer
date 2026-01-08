import { Layers, Info } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { MatrixNode } from './MatrixNode';
import { ModeSwitch } from './ModeSwitch';
import { MatrixToolbar } from './MatrixToolbar';

/**
 * Main view component displaying the matrix visualization
 */
export function MainView() {
    const { activeFolder, maxDepth, setMaxDepth, viewMode } = useAppStore();

    if (!activeFolder) {
        return (
            <div className="flex-1 bg-gray-900 flex items-center justify-center">
                <div className="text-center text-gray-400">
                    <Layers size={64} className="mx-auto mb-4 opacity-50" />
                    <h2 className="text-xl font-semibold mb-2">No Folder Selected</h2>
                    <p className="text-sm">Select a root folder from the sidebar to begin exploring</p>
                </div>
            </div>
        );
    }

    const folderName = activeFolder.split(/[/\\]/).pop() || activeFolder;

    return (
        <div className="flex-1 bg-gray-900 flex flex-col h-screen">
            {/* Header with controls */}
            <div className="bg-gray-800 border-b border-gray-700 p-4">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h1 className="text-white text-xl font-bold">{folderName}</h1>
                        <p className="text-gray-400 text-sm truncate">{activeFolder}</p>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Mode Switcher */}
                        <ModeSwitch />

                        {/* Max Depth Control */}
                        <div className="flex items-center gap-3 bg-gray-700 px-4 py-2 rounded">
                            <Layers size={18} className="text-gray-300" />
                            <span className="text-white text-sm font-medium">Max Depth:</span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setMaxDepth(maxDepth - 1)}
                                    disabled={maxDepth <= 1}
                                    className="px-3 py-1 bg-gray-600 hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded transition-colors"
                                >
                                    -
                                </button>
                                <span className="text-white font-bold w-8 text-center">{maxDepth}</span>
                                <button
                                    onClick={() => setMaxDepth(maxDepth + 1)}
                                    disabled={maxDepth >= 10}
                                    className="px-3 py-1 bg-gray-600 hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded transition-colors"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info banner */}
                <div className="flex items-start gap-2 bg-blue-900/30 border border-blue-700/50 rounded p-3 text-sm">
                    <Info size={16} className="text-blue-400 flex-shrink-0 mt-0.5" />
                    <div className="text-blue-200">
                        <strong>Tip:</strong>
                        {viewMode === 'explorer'
                            ? 'Drag files between folders to move them. Adjust max depth to see deeper folder structures.'
                            : 'Select a preset and deploy structure. Files dropped in Matrix mode will be auto-renamed with folder suffix.'
                        }
                    </div>
                </div>
            </div>

            {/* Matrix Toolbar - Only in Matrix Mode */}
            {viewMode === 'matrix' && <MatrixToolbar />}

            {/* Matrix visualization */}
            <div className="flex-1 overflow-auto p-6">
                <MatrixNode
                    key={activeFolder} // Force re-mount when folder changes
                    path={activeFolder}
                    isDirectory={true}
                    name={folderName}
                    depth={0}
                    maxDepth={maxDepth}
                />
            </div>
        </div>
    );
}
