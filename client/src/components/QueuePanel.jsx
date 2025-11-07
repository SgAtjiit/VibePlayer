import { usePlayer } from "../context/PlayerContext";
import { motion, Reorder } from "framer-motion";
import { useState, useEffect } from "react";
import { HiX, HiMenu } from "react-icons/hi";
import { MdDragIndicator } from "react-icons/md";

export default function QueuePanel({ isMobile: isMobileProp, onClose }) {
  const { queue, current, play, removeFromQueue, clearQueue, currentIndex, reorderQueue } = usePlayer();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [localQueue, setLocalQueue] = useState(queue);

  const isMobileView = isMobileProp !== undefined ? isMobileProp : isMobile;

  useEffect(() => {
    setLocalQueue(queue);
  }, [queue]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleReorder = (newOrder) => {
    setLocalQueue(newOrder);
    // Find how items moved and update the actual queue
    newOrder.forEach((song, newIndex) => {
      const oldIndex = queue.findIndex(s => s.videoId === song.videoId && queue.indexOf(s) === oldIndex);
      if (oldIndex !== -1 && oldIndex !== newIndex) {
        reorderQueue(oldIndex, newIndex);
      }
    });
  };

  if (!queue.length)
    return (
      <aside className={`${isMobileProp ? "w-full h-full" : "w-80"} bg-[#111] border-l border-gray-800 p-4 overflow-y-auto`}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-lg">Queue</h2>
          {isMobileProp && onClose && (
            <motion.button
              onClick={onClose}
              className="text-2xl p-2"
              whileTap={{ scale: 0.9 }}
            >
              <HiX />
            </motion.button>
          )}
        </div>
        <p className="text-gray-500 text-center py-8">Queue is empty</p>
      </aside>
    );

  return (
    <aside className={`${isMobileProp ? "w-full h-full" : "w-80"} bg-[#111] border-l border-gray-800 p-4 overflow-y-auto flex flex-col`}>
      <div className="flex justify-between items-center mb-4 sticky top-0 bg-[#111] pb-3 border-b border-gray-800">
        <div className="flex items-center gap-3">
          {isMobileProp && onClose && (
            <motion.button
              onClick={onClose}
              className="text-2xl"
              whileTap={{ scale: 0.9 }}
            >
              <HiX />
            </motion.button>
          )}
          <h2 className="font-semibold text-lg">Queue ({queue.length})</h2>
        </div>
        <motion.button
          onClick={clearQueue}
          className="text-xs text-red-400 hover:text-red-300 px-3 py-1.5 bg-red-900/20 rounded-full"
          whileTap={{ scale: 0.95 }}
        >
          Clear All
        </motion.button>
      </div>
      
      <Reorder.Group axis="y" values={localQueue} onReorder={handleReorder} className="space-y-1 flex-1">
        {localQueue.map((song, idx) => (
          <Reorder.Item
            key={`${song.videoId}-${idx}`}
            value={song}
            className={`flex items-center gap-2 sm:gap-3 p-2 rounded-lg group relative ${
              idx === currentIndex ? "bg-accent/20 border border-accent/30" : "hover:bg-[#222]"
            } transition cursor-grab active:cursor-grabbing`}
          >
            <div onClick={() => play(song)} className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
              <span className="text-xs text-gray-500 w-6 shrink-0">{idx + 1}</span>
              <MdDragIndicator className="text-gray-500 cursor-grab text-xl" />
              <img src={song.thumbnail} alt="" className="w-10 h-10 sm:w-12 sm:h-12 rounded-md shrink-0" />
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-medium truncate ${idx === currentIndex ? "text-accent" : ""}`}>
                  {song.title}
                </p>
                <p className="text-xs text-gray-400 truncate">{song.channel}</p>
              </div>
            </div>
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                removeFromQueue(idx);
              }}
              className={`text-red-400 hover:text-red-300 px-2 sm:px-3 py-1 shrink-0 ${
                isMobileView ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              } transition-opacity text-lg`}
              whileTap={{ scale: 0.9 }}
              title="Remove from queue"
            >
              <HiX />
            </motion.button>
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </aside>
  );
}
