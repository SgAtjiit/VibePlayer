import Sidebar from "./components/Sidebar";
import Playerbar from "./components/Playerbar";
import { PlayerProvider } from "./context/PlayerContext";
import { ToastProvider } from "./context/ToastContext";

export default function App() {
  return (
    <PlayerProvider>
      <ToastProvider>
        <div className="flex h-screen bg-bg text-white">
          <Sidebar />
          <Playerbar />
        </div>
      </ToastProvider>
    </PlayerProvider>
  );
}
