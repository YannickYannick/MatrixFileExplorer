import path from 'path';

/**
 * Utility functions for filename manipulation in Matrix mode
 */

/**
 * Adds a suffix to a filename before the extension
 * Example: addSuffixToFilename('document.pdf', 'Plans') => 'document_Plans.pdf'
 * 
 * @param filename - Original filename with extension
 * @param suffix - Suffix to add (usually folder name)
 * @returns Filename with suffix, or original if suffix already exists
 */
export function addSuffixToFilename(filename: string, suffix: string): string {
    const ext = path.extname(filename);
    const base = path.basename(filename, ext);

    // Check if suffix already exists to avoid duplication
    const suffixPattern = `_${suffix}`;
    if (base.endsWith(suffixPattern)) {
        return filename; // Suffix already present
    }

    return `${base}${suffixPattern}${ext}`;
}

/**
 * Checks if a filename already has a specific suffix
 * 
 * @param filename - Filename to check
 * @param suffix - Suffix to look for
 * @returns true if suffix is present
 */
export function hasSuffix(filename: string, suffix: string): boolean {
    const ext = path.extname(filename);
    const base = path.basename(filename, ext);
    return base.endsWith(`_${suffix}`);
}

/**
 * Extracts the base name without suffix and extension
 * Example: getBaseName('document_Plans.pdf') => 'document'
 * 
 * @param filename - Filename with potential suffix
 * @returns Base name without suffix
 */
export function getBaseName(filename: string): string {
    const ext = path.extname(filename);
    const nameWithoutExt = path.basename(filename, ext);

    // Remove suffix pattern (_XXX)
    const suffixMatch = nameWithoutExt.match(/^(.+)_[^_]+$/);
    return suffixMatch ? suffixMatch[1] : nameWithoutExt;
}
