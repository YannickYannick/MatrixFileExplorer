import { useState } from 'react';
import { X, Plus, GripVertical, Trash2, Save, Edit2 } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import type { Preset } from '@/types/preset';

type PresetManagerProps = {
    isOpen: boolean;
    onClose: () => void;
};

/**
 * PresetManager - Modal for managing (create, edit, delete) presets
 */
export function PresetManager({ isOpen, onClose }: PresetManagerProps) {
    const { presets, addPreset, updatePreset, deletePreset, resetToDefaultPresets } = useAppStore();

    const [editingId, setEditingId] = useState<string | null>(null);
    const [newPreset, setNewPreset] = useState<Partial<Preset>>({
        name: '',
        description: '',
        folders: [],
        icon: '📁',
        color: '#3b82f6',
    });

    if (!isOpen) return null;

    const handleAddFolder = () => {
        setNewPreset(prev => ({
            ...prev,
            folders: [...(prev.folders || []), `Nouveau Dossier ${(prev.folders?.length || 0) + 1}`],
        }));
    };

    const handleRemoveFolder = (index: number) => {
        setNewPreset(prev => ({
            ...prev,
            folders: prev.folders?.filter((_, i) => i !== index) || [],
        }));
    };

    const handleFolderNameChange = (index: number, value: string) => {
        setNewPreset(prev => ({
            ...prev,
            folders: prev.folders?.map((f, i) => i === index ? value : f) || [],
        }));
    };

    const handleSavePreset = () => {
        if (!newPreset.name || !newPreset.folders || newPreset.folders.length === 0) {
            alert('Le preset doit avoir un nom et au moins un dossier !');
            return;
        }

        if (editingId) {
            // Update existing preset
            updatePreset(editingId, {
                name: newPreset.name,
                description: newPreset.description,
                folders: newPreset.folders,
                icon: newPreset.icon,
                color: newPreset.color,
            });
            alert(`✅ Preset "${newPreset.name}" mis à jour avec succès !`);
            setEditingId(null);
        } else {
            // Create new preset
            addPreset({
                id: `preset-${Date.now()}`,
                name: newPreset.name,
                description: newPreset.description,
                folders: newPreset.folders,
                icon: newPreset.icon,
                color: newPreset.color,
            });
            alert(`✅ Preset "${newPreset.name}" créé avec succès !`);
        }

        // Reset form
        setNewPreset({
            name: '',
            description: '',
            folders: [],
            icon: '📁',
            color: '#3b82f6',
        });
    };

    const handleEditPreset = (preset: Preset) => {
        setEditingId(preset.id);
        setNewPreset({
            name: preset.name,
            description: preset.description,
            folders: [...preset.folders],
            icon: preset.icon,
            color: preset.color,
        });
        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setNewPreset({
            name: '',
            description: '',
            folders: [],
            icon: '📁',
            color: '#3b82f6',
        });
    };

    const handleDeletePreset = (id: string) => {
        const preset = presets.find(p => p.id === id);
        if (window.confirm(`Supprimer le preset "${preset?.name}" ?`)) {
            deletePreset(id);
            if (editingId === id) {
                handleCancelEdit();
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-700">
                    <h2 className="text-2xl font-bold text-white">Gestionnaire de Presets</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-white">
                                {editingId ? 'Éditer le Preset' : 'Créer un Nouveau Preset'}
                            </h3>
                            {editingId && (
                                <button
                                    onClick={handleCancelEdit}
                                    className="text-sm text-gray-400 hover:text-white transition-colors"
                                >
                                    Annuler l'édition
                                </button>
                            )}
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-300 mb-2">Nom du Preset</label>
                                    <input
                                        type="text"
                                        value={newPreset.name}
                                        onChange={(e) => setNewPreset({ ...newPreset, name: e.target.value })}
                                        placeholder="Ex: Projet Client"
                                        className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-300 mb-2">Icône (Emoji)</label>
                                    <input
                                        type="text"
                                        value={newPreset.icon}
                                        onChange={(e) => setNewPreset({ ...newPreset, icon: e.target.value })}
                                        placeholder="📁"
                                        maxLength={2}
                                        className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-center text-2xl"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-2">Description (optionnelle)</label>
                                <textarea
                                    value={newPreset.description}
                                    onChange={(e) => setNewPreset({ ...newPreset, description: e.target.value })}
                                    placeholder="Description du preset"
                                    rows={2}
                                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-2">Dossiers (dans l'ordre)</label>
                                <div className="space-y-2">
                                    {newPreset.folders?.map((folder, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <GripVertical size={16} className="text-gray-500" />
                                            <input
                                                type="text"
                                                value={folder}
                                                onChange={(e) => handleFolderNameChange(index, e.target.value)}
                                                className="flex-1 bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                                            />
                                            <button
                                                onClick={() => handleRemoveFolder(index)}
                                                className="text-red-400 hover:text-red-300 transition-colors"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={handleAddFolder}
                                    className="mt-3 flex items-center gap-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors text-sm"
                                >
                                    <Plus size={16} />
                                    Ajouter un dossier
                                </button>
                            </div>

                            <button
                                onClick={handleSavePreset}
                                disabled={!newPreset.name || !newPreset.folders || newPreset.folders.length === 0}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded font-medium transition-colors"
                            >
                                <Save size={18} />
                                {editingId ? 'Mettre à Jour le Preset' : 'Créer le Preset'}
                            </button>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-white mb-4">Presets Existants</h3>
                        <div className="space-y-3">
                            {presets.map((preset) => (
                                <div
                                    key={preset.id}
                                    className={`bg-gray-900 p-4 rounded-lg border ${editingId === preset.id ? 'border-blue-500' : 'border-gray-700'
                                        } flex items-center justify-between`}
                                >
                                    <div className="flex items-center gap-4">
                                        <span className="text-3xl">{preset.icon}</span>
                                        <div>
                                            <h4 className="text-white font-medium">{preset.name}</h4>
                                            <p className="text-sm text-gray-400">
                                                {preset.folders.length} dossiers: {preset.folders.join(', ')}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleEditPreset(preset)}
                                            className="text-blue-400 hover:text-blue-300 transition-colors"
                                            title="Éditer ce preset"
                                        >
                                            <Edit2 size={20} />
                                        </button>
                                        <button
                                            onClick={() => handleDeletePreset(preset.id)}
                                            className="text-red-400 hover:text-red-300 transition-colors"
                                            title="Supprimer ce preset"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            if (window.confirm('Réinitialiser tous les presets aux valeurs par défaut ?')) {
                                resetToDefaultPresets();
                                handleCancelEdit();
                                alert('✅ Presets réinitialisés !');
                            }
                        }}
                        className="w-full px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded font-medium transition-colors"
                    >
                        Réinitialiser aux Presets par Défaut
                    </button>
                </div>
            </div>
        </div>
    );
}
