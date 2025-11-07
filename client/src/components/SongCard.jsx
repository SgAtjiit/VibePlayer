import { usePlayer } from "../context/PlayerContext";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { HiHeart, HiOutlineHeart, HiDotsVertical, HiPlus, HiCollection, HiMusicNote } from "react-icons/hi";

export default function SongCard({ song }) {
  const { play, toggleLike, liked, current, playlists, addToPlaylist, addToQueue } = usePlayer();
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const isLiked = liked.some((t) => t.videoId === song.videoId);
  const isPlaying = current?.videoId === song.videoId;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <motion.div
      className={`bg-[#181818] p-3 rounded-xl cursor-pointer hover:bg-[#222] transition flex flex-col relative group ${
        isPlaying ? "ring-2 ring-accent" : ""
      }`}
      onClick={() => play(song)}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="relative">
        <img
          src={song.thumbnail}
          alt={song.title}
          className="rounded-lg mb-2 object-cover w-full aspect-square"
        />
        {isPlaying && (
          <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="text-4xl text-accent"
            >
              <HiMusicNote />
            </motion.div>
          </div>
        )}
      </div>
      <h3 className="text-sm font-semibold truncate">{song.title}</h3>
      <p className="text-xs text-gray-400 truncate">{song.channel}</p>

      {/* Desktop: Show on hover, Mobile: Always visible */}
      <div className={`absolute top-2 right-2 flex gap-1 ${isMobile ? "opacity-100" : "opacity-0 group-hover:opacity-100"} transition-opacity`}>
        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            toggleLike(song);
          }}
          className="text-xl bg-black/70 backdrop-blur-sm rounded-full p-2 min-w-10 min-h-10 flex items-center justify-center"
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          title={isLiked ? "Unlike" : "Like"}
        >
          {isLiked ? <HiHeart className="text-red-500" /> : <HiOutlineHeart />}
        </motion.button>

        <motion.button
          onClick={(e) => {
            e.stopPropagation();
            setShowMoreMenu(!showMoreMenu);
          }}
          className="text-xl bg-black/70 backdrop-blur-sm rounded-full p-2 min-w-10 min-h-10 flex items-center justify-center"
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          title="More options"
        >
          <HiDotsVertical />
        </motion.button>
      </div>

      {/* More Options Menu */}
      <AnimatePresence>
        {showMoreMenu && (
          <>
            {/* Backdrop for mobile */}
            {isMobile && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-40"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMoreMenu(false);
                }}
              />
            )}
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`${
                isMobile
                  ? "fixed bottom-0 left-0 right-0 bg-[#282828] rounded-t-2xl shadow-2xl p-4 z-50 max-h-[60vh] overflow-y-auto"
                  : "absolute top-12 right-2 bg-[#282828] rounded-lg shadow-xl p-2 z-20 min-w-[180px]"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {isMobile && (
                <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-4"></div>
              )}
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addToQueue(song);
                  setShowMoreMenu(false);
                }}
                className={`w-full text-left px-3 rounded hover:bg-[#3e3e3e] flex items-center gap-2 ${
                  isMobile ? "py-3 text-base" : "py-2 text-sm"
                }`}
              >
                <HiPlus /> Add to Queue
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMoreMenu(false);
                  setShowPlaylistMenu(true);
                }}
                className={`w-full text-left px-3 rounded hover:bg-[#3e3e3e] flex items-center gap-2 ${
                  isMobile ? "py-3 text-base" : "py-2 text-sm"
                }`}
              >
                <HiCollection /> Add to Playlist
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Playlist Menu */}
      <AnimatePresence>
        {showPlaylistMenu && (
          <>
            {/* Backdrop for mobile */}
            {isMobile && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-40"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPlaylistMenu(false);
                }}
              />
            )}
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`${
                isMobile
                  ? "fixed bottom-0 left-0 right-0 bg-[#282828] rounded-t-2xl shadow-2xl p-4 z-50 max-h-[60vh] overflow-y-auto"
                  : "absolute top-12 right-2 bg-[#282828] rounded-lg shadow-xl p-2 z-20 min-w-[150px]"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {isMobile && (
                <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-4"></div>
              )}
              <div className={`${isMobile ? "text-sm" : "text-xs"} text-gray-400 px-2 py-1 mb-1 font-semibold`}>
                Add to playlist
              </div>
              {playlists && playlists.length > 0 ? (
                playlists.map((playlist) => (
                  <button
                    key={playlist.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      addToPlaylist(playlist.id, song);
                      setShowPlaylistMenu(false);
                    }}
                    className={`w-full text-left px-3 rounded hover:bg-[#3e3e3e] ${
                      isMobile ? "py-3 text-base" : "py-1.5 text-sm"
                    }`}
                  >
                    {playlist.name}
                  </button>
                ))
              ) : (
                <div className={`${isMobile ? "text-sm" : "text-xs"} text-gray-500 px-2 py-1`}>
                  No playlists yet
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
