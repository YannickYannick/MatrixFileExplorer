import { Sidebar } from './components/Sidebar';
import { MainView } from './components/MainView';

function App() {
    return (
        <div className="flex h-screen overflow-hidden bg-gray-900">
            <Sidebar />
            <MainView />
        </div>
    );
}

export default App;
