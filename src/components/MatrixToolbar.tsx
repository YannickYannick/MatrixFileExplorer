import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { Eye, EyeOff, Download, Grid3x3, Settings } from 'lucide-react';
import { PresetManager } from './PresetManager';

/**
 * MatrixToolbar - Toolbar specific to Matrix mode
 * Shows preset selector, deploy button, and visibility toggle
 */
export function MatrixToolbar() {
    const {
        activePresetId,
        presets,
        setActivePreset,
        showAllFolders,
        toggleShowAllFolders,
        activeFolder,
        triggerRefresh,
    } = useAppStore();

    const [canDeploy] = useState(true);
    const [isPresetManagerOpen, setIsPresetManagerOpen] = useState(false);

    const activePreset = presets.find(p => p.id === activePresetId);

    const handleDeployStructure = async () => {
        if (!activeFolder || !activePresetId) return;

        const preset = presets.find(p => p.id === activePresetId);
        if (!preset) return;

        try {
            const isEmpty = await window.electron.checkFolderEmpty(activeFolder);

            if (!isEmpty) {
                alert(`❌ Le dossier n'est pas vide !\n\nLe déploiement nécessite un dossier sans sous-dossiers.\nLes fichiers sont tolérés.`);
                return;
            }

            await window.electron.createFolderStructure(activeFolder, preset.folders);
            triggerRefresh();

            alert(`✅ Structure "${preset.name}" déployée avec succès !\n\n${preset.folders.length} dossiers créés.`);
        } catch (error) {
            alert(`❌ Erreur lors du déploiement:\n\n${error instanceof Error ? error.message : 'Erreur inconnue'}`);
        }
    };

    return (
        <div className="flex items-center gap-4 px-4 py-3 bg-gray-800 border-b border-gray-700">
            {/* Preset Selector */}
            <div className="flex items-center gap-2 flex-1">
                <Grid3x3 size={18} className="text-green-500" />
                <select
                    value={activePresetId || ''}
                    onChange={(e) => setActivePreset(e.target.value || null)}
                    className="
            bg-gray-700 text-white px-3 py-2 rounded-md text-sm
            border border-gray-600 hover:border-gray-500
            focus:outline-none focus:ring-2 focus:ring-green-500
            cursor-pointer
          "
                >
                    <option value="">Aucun preset sélectionné</option>
                    {presets.map((preset) => (
                        <option key={preset.id} value={preset.id}>
                            {preset.icon ? `${preset.icon} ` : ''}{preset.name}
                        </option>
                    ))}
                </select>

                {activePreset && (
                    <span className="text-xs text-gray-400 italic">
                        {activePreset.folders.length} dossiers
                    </span>
                )}
            </div>

            {/* Deploy Button */}
            <button
                onClick={handleDeployStructure}
                disabled={!activePresetId || !activeFolder || !canDeploy}
                className={`
          flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition-all
          ${activePresetId && activeFolder && canDeploy
                        ? 'bg-green-600 hover:bg-green-700 text-white cursor-pointer'
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }
        `}
                title={
                    !activePresetId
                        ? 'Sélectionnez un preset'
                        : !activeFolder
                            ? 'Sélectionnez un dossier'
                            : !canDeploy
                                ? 'Le dossier doit être vide'
                                : 'Déployer la structure de dossiers'
                }
            >
                <Download size={16} />
                Déployer Structure
            </button>

            {/* Visibility Toggle */}
            <button
                onClick={toggleShowAllFolders}
                className={`
          flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-all
          ${showAllFolders
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-400 hover:text-gray-200'
                    }
        `}
                title={showAllFolders ? 'Masquer les dossiers hors-preset' : 'Afficher tous les dossiers'}
            >
                {showAllFolders ? <Eye size={16} /> : <EyeOff size={16} />}
                <span className="hidden sm:inline">
                    {showAllFolders ? 'Tout visible' : 'Filtre actif'}
                </span>
            </button>

            {/* Preset Manager Button */}
            <button
                onClick={() => setIsPresetManagerOpen(true)}
                className="
          flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-all
          bg-gray-700 text-gray-400 hover:text-gray-200 hover:bg-gray-600
        "
                title="Gérer les presets"
            >
                <Settings size={16} />
                <span className="hidden sm:inline">Presets</span>
            </button>

            {/* Preset Manager Modal */}
            <PresetManager
                isOpen={isPresetManagerOpen}
                onClose={() => setIsPresetManagerOpen(false)}
            />
        </div>
    );
}
