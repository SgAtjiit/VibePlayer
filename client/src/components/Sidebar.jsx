import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiSearch, HiHeart, HiCollection, HiMenu, HiX, HiViewList, HiHome } from "react-icons/hi";
import Home from "../pages/Home";
import Search from "../pages/Search";
import Library from "../pages/Library";
import Playlists from "../pages/Playlists";
import QueuePanel from "./QueuePanel";
import { usePlayer } from "../context/PlayerContext";

export default function Sidebar() {
  const [active, setActive] = useState("Home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileQueueOpen, setIsMobileQueueOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const { queue } = usePlayer();

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setIsMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const navItems = [
    { name: "Home", icon: HiHome },
    { name: "Search", icon: HiSearch },
    { name: "Library", icon: HiHeart },
    { name: "Playlists", icon: HiCollection },
  ];

  const renderPage = () => {
    switch (active) {
      case "Home":
        return <Home />;
      case "Library":
        return <Library />;
      case "Playlists":
        return <Playlists />;
      case "Search":
      default:
        return <Search />;
    }
  };

  const handleNavClick = (item) => {
    setActive(item);
    if (isMobile) setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen w-full">
      {/* Mobile Header */}
      {isMobile && (
        <div className="fixed top-0 left-0 right-0 bg-[#111] border-b border-gray-800 px-3 py-3 flex items-center justify-between z-40">
          {/* Left: Menu Button */}
          <motion.button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-2xl p-1.5 hover:bg-[#222] rounded-lg transition-colors"
            whileTap={{ scale: 0.9 }}
            title="Menu"
          >
            {isMobileMenuOpen ? <HiX /> : <HiMenu />}
          </motion.button>

          {/* Center: Logo */}
          <div className="absolute left-1/2 transform -translate-x-1/2">
            <h1 className="text-lg font-bold text-accent tracking-wide">VibePlayer</h1>
          </div>
          
          {/* Right: Queue Button */}
          <motion.button
            onClick={() => setIsMobileQueueOpen(!isMobileQueueOpen)}
            className="text-2xl p-1.5 hover:bg-[#222] rounded-lg transition-colors relative"
            whileTap={{ scale: 0.9 }}
            title="Queue"
          >
            <HiViewList />
            {queue.length > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 bg-accent text-black text-[10px] font-bold rounded-full min-w-4 h-4 px-1 flex items-center justify-center"
              >
                {queue.length}
              </motion.span>
            )}
          </motion.button>
        </div>
      )}

      {/* Sidebar - Desktop always visible, Mobile as overlay */}
      <AnimatePresence>
        {(!isMobile || isMobileMenuOpen) && (
          <motion.aside
            initial={isMobile ? { x: -280 } : false}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className={`${
              isMobile
                ? "fixed inset-y-0 left-0 z-50 w-64 shadow-2xl"
                : "relative w-64"
            } bg-[#111] border-r border-gray-800 flex flex-col p-5`}
          >
            {!isMobile && (
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-accent mb-1">VibePlayer</h1>
                <p className="text-xs text-gray-500">Your music, your way</p>
              </div>
            )}

            {isMobile && <div className="h-16"></div>}

            <nav className="space-y-2">
              {navItems.map((item) => (
                <motion.button
                  key={item.name}
                  onClick={() => handleNavClick(item.name)}
                  className={`flex items-center gap-3 text-left w-full px-4 py-3 rounded-lg transition ${
                    active === item.name
                      ? "bg-accent/20 text-accent font-semibold"
                      : "text-gray-400 hover:text-white hover:bg-[#1a1a1a]"
                  }`}
                  whileTap={{ scale: 0.98 }}
                >
                  <item.icon className="text-xl" />
                  <span>{item.name}</span>
                </motion.button>
              ))}
            </nav>

            {!isMobile && (
              <div className="mt-auto pt-4 border-t border-gray-800">
                <div className="text-xs text-gray-500 space-y-1">
                  <p>Keyboard shortcuts:</p>
                  <p>• Space: Play/Pause</p>
                  <p>• ← →: Prev/Next</p>
                  <p>• Ctrl+S: Shuffle</p>
                  <p>• Ctrl+R: Repeat</p>
                </div>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Overlay for mobile */}
      {isMobile && isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/70 z-40"
        />
      )}

      <main className={`flex-1 overflow-y-auto ${isMobile ? "pt-16 px-4 pb-6" : "p-6"}`}>
        {renderPage()}
      </main>

      {/* Queue Panel - Fixed on right side (desktop) or overlay (mobile) */}
      {!isMobile && <QueuePanel />}
      
      {/* Mobile Queue Overlay */}
      <AnimatePresence>
        {isMobile && isMobileQueueOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileQueueOpen(false)}
              className="fixed inset-0 bg-black/70 z-40"
            />
            
            {/* Queue Panel Slide from Right */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-sm z-50 pt-16"
            >
              <QueuePanel isMobile={true} onClose={() => setIsMobileQueueOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
