import { useAppStore } from '@/store/appStore';
import { Folder, Grid3x3 } from 'lucide-react';

/**
 * ModeSwitch component allows switching between Explorer and Matrix views
 */
export function ModeSwitch() {
    const { viewMode, setViewMode } = useAppStore();

    return (
        <div className="flex gap-1 p-1 bg-gray-800 rounded-lg">
            <button
                onClick={() => setViewMode('explorer')}
                className={`
          flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition-all
          ${viewMode === 'explorer'
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
                    }
        `}
                title="Mode Explorateur - Gestion libre des fichiers"
            >
                <Folder size={18} />
                <span>Explorateur</span>
            </button>

            <button
                onClick={() => setViewMode('matrix')}
                className={`
          flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition-all
          ${viewMode === 'matrix'
                        ? 'bg-green-600 text-white shadow-lg'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
                    }
        `}
                title="Mode Matrice - Déploiement structuré avec presets"
            >
                <Grid3x3 size={18} />
                <span>Matrice</span>
            </button>
        </div>
    );
}
