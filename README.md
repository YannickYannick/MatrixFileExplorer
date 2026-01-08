# MatrixFile Explorer

An alternative Windows file explorer with recursive matrix visualization of folder structures.

## Features

- 📁 **Matrix Visualization**: View folders as nested "boxes" instead of linear lists
- 🔄 **Recursive Display**: Configurable depth levels (1-10) for exploring folder hierarchies
- 🎯 **Drag & Drop**: Move files between folders with native HTML5 drag and drop
- 🎨 **Depth-Based Styling**: Visual hierarchy with color-coded depth levels
- 💾 **Persistent State**: Root folders and settings saved to localStorage
- 🔒 **Secure Architecture**: Electron with context isolation and IPC bridge

## Tech Stack

- **Electron** - Desktop application framework
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **Lucide React** - Icons

## Installation

```bash
# Install dependencies
npm install

# Run in development mode
npm run electron:dev

# Build for production
npm run electron:build
```

## Project Structure

```
MatrixFileExplorer/
├── electron/           # Electron main process
│   ├── main.ts        # App entry point
│   ├── preload.ts     # IPC bridge
│   └── ipc-handlers.ts # File system operations
├── src/               # React application
│   ├── components/    # React components
│   ├── hooks/         # Custom hooks
│   ├── store/         # Zustand store
│   └── types/         # TypeScript definitions
└── build-electron.js  # Electron build script
```

## Usage

1. **Add Root Folders**: Click "Add Folder" in the sidebar
2. **Select a Folder**: Click any root folder to view its contents
3. **Adjust Depth**: Use the +/- controls to change recursion depth
4. **Move Files**: Drag files from one folder to another

## Architecture

### Security

- **Context Isolation**: Renderer process cannot directly access Node.js APIs
- **IPC Bridge**: Secure communication via `contextBridge`
- **No Direct fs Access**: All file operations go through validated IPC handlers

### Recursive Component

The `MatrixNode` component recursively renders itself:
- Each folder can contain more `MatrixNode` instances
- Depth tracking prevents infinite recursion
- Lazy loading for performance

## Development

```bash
# Type check
npm run type-check

# Build Electron files only
npm run build:electron

# Full build
npm run build
```

## License

MIT
