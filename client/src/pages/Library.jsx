import { usePlayer } from "../context/PlayerContext";
import { motion } from "framer-motion";
import { HiHeart, HiOutlineHeart, HiPlay, HiDotsVertical, HiPlus, HiCollection } from "react-icons/hi";
import { IoMusicalNotes } from "react-icons/io5";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";

export default function Library() {
  const { liked, play, toggleLike, addToQueue, playlists, addToPlaylist } = usePlayer();
  const [showMoreMenu, setShowMoreMenu] = useState(null);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(null);

  return (
    <div className="pb-32">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          Liked Songs <HiHeart className="text-red-500" />
        </h1>
        <p className="text-gray-400">
          {liked.length} {liked.length === 1 ? "song" : "songs"}
        </p>
      </div>

      {liked.length === 0 ? (
        <div className="text-center py-20">
          <IoMusicalNotes className="text-6xl mb-4 mx-auto text-gray-600" />
          <p className="text-gray-400 text-lg mb-2">No liked songs yet</p>
          <p className="text-gray-500 text-sm">
            Songs you like will appear here
          </p>
        </div>
      ) : (
        <>
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {liked.map((song, idx) => (
              <motion.div
                key={song.videoId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="bg-[#181818] hover:bg-[#222] rounded-lg p-3 sm:p-4 flex items-center gap-3 sm:gap-4 group/libraryitem transition-colors"
              >
                {/* Index Number / Play Button */}
                <div className="w-8 text-center text-gray-400 font-medium shrink-0">
                  <span className="group-hover/libraryitem:hidden">{idx + 1}</span>
                  <motion.button
                    onClick={() => play(song)}
                    className="hidden group-hover/libraryitem:inline-flex items-center justify-center w-8 h-8 hover:text-accent transition-colors"
                    whileTap={{ scale: 0.9 }}
                    title="Play"
                  >
                    <HiPlay className="text-xl" />
                  </motion.button>
                </div>

                {/* Thumbnail */}
                <img
                  src={song.thumbnail}
                  alt={song.title}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-md object-cover shrink-0 cursor-pointer"
                  onClick={() => play(song)}
                />

                {/* Song Info */}
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => play(song)}>
                  <h3 className="font-semibold text-sm sm:text-base truncate hover:text-accent transition-colors">
                    {song.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-400 truncate">{song.channel}</p>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Unlike Button (always liked in library) */}
                  <motion.button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLike(song);
                    }}
                    className="p-2 text-red-500 transition-colors"
                    whileTap={{ scale: 0.9 }}
                    title="Unlike"
                  >
                    <HiHeart className="text-xl" />
                  </motion.button>

                  {/* More Options Button */}
                  <motion.button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMoreMenu(showMoreMenu === song.videoId ? null : song.videoId);
                    }}
                    className="p-2 text-gray-400 hover:text-white transition-colors opacity-0 group-hover/libraryitem:opacity-100"
                    whileTap={{ scale: 0.9 }}
                    title="More options"
                  >
                    <HiDotsVertical className="text-xl" />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* More Options Menu */}
          <AnimatePresence>
            {showMoreMenu && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 z-40"
                  onClick={() => setShowMoreMenu(null)}
                />
                
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", damping: 30, stiffness: 300 }}
                  className="fixed bottom-0 left-0 right-0 bg-[#282828] rounded-t-2xl p-6 z-50 max-h-[70vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-6"></div>
                  
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        const song = liked.find(s => s.videoId === showMoreMenu);
                        addToQueue(song);
                        setShowMoreMenu(null);
                      }}
                      className="w-full flex items-center gap-4 p-3 hover:bg-[#333] rounded-lg transition text-left"
                    >
                      <HiPlus className="text-2xl" />
                      <span className="text-base">Add to Queue</span>
                    </button>
                    
                    <button
                      onClick={() => {
                        setShowPlaylistMenu(showMoreMenu);
                        setShowMoreMenu(null);
                      }}
                      className="w-full flex items-center gap-4 p-3 hover:bg-[#333] rounded-lg transition text-left"
                    >
                      <HiCollection className="text-2xl" />
                      <span className="text-base">Add to Playlist</span>
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Playlist Selection Menu */}
          <AnimatePresence>
            {showPlaylistMenu && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 z-40"
                  onClick={() => setShowPlaylistMenu(null)}
                />
                
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", damping: 30, stiffness: 300 }}
                  className="fixed bottom-0 left-0 right-0 bg-[#282828] rounded-t-2xl p-6 z-50 max-h-[70vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-6"></div>
                  <h3 className="text-xl font-bold mb-4">Add to Playlist</h3>
                  
                  <div className="space-y-2">
                    {playlists && playlists.length > 0 ? (
                      playlists.map((playlist) => (
                        <button
                          key={playlist.id}
                          onClick={() => {
                            const song = liked.find(s => s.videoId === showPlaylistMenu);
                            addToPlaylist(playlist.id, song);
                            setShowPlaylistMenu(null);
                          }}
                          className="w-full flex items-center gap-4 p-3 hover:bg-[#333] rounded-lg transition text-left"
                        >
                          <div className="w-12 h-12 bg-linear-to-br from-accent/40 to-purple-600/40 rounded-md flex items-center justify-center shrink-0">
                            <HiCollection className="text-xl" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold truncate">{playlist.name}</p>
                            <p className="text-sm text-gray-400">
                              {playlist.songs.length} {playlist.songs.length === 1 ? "song" : "songs"}
                            </p>
                          </div>
                        </button>
                      ))
                    ) : (
                      <p className="text-gray-400 text-center py-4">
                        No playlists yet. Create one first!
                      </p>
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
