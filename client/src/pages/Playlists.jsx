import { useState, useEffect } from "react";
import { usePlayer } from "../context/PlayerContext";
import SongCard from "../components/SongCard";
import { motion, AnimatePresence } from "framer-motion";
import { HiPlay, HiTrash, HiPlus, HiMusicNote, HiArrowLeft, HiSparkles, HiHeart, HiOutlineHeart, HiDotsVertical, HiCollection } from "react-icons/hi";
import { IoMusicalNotes } from "react-icons/io5";
import { searchYouTube } from "../utils/youtube";

export default function Playlists() {
  const { playlists, createPlaylist, deletePlaylist, removeFromPlaylist, playAll, play, liked, toggleLike, addToQueue, addToPlaylist } = usePlayer();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(null);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(null);

  const handleCreatePlaylist = (e) => {
    e.preventDefault();
    if (newPlaylistName.trim()) {
      createPlaylist(newPlaylistName.trim());
      setNewPlaylistName("");
      setShowCreateModal(false);
    }
  };

  const currentPlaylist = playlists?.find((p) => p.id === selectedPlaylist);

  // Fetch recommendations when a playlist is selected
  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!currentPlaylist || currentPlaylist.songs.length === 0) {
        setRecommendations([]);
        return;
      }

      setLoadingRecs(true);
      try {
        // Extract unique artists from playlist songs
        const artists = [...new Set(
          currentPlaylist.songs.map(song => {
            // Try to extract artist from channel name or title
            const channel = song.channel || "";
            const title = song.title || "";
            // Remove common suffixes like "Official", "VEVO", etc.
            const cleanChannel = channel.replace(/\s*(official|vevo|music|records|entertainment|movies|channel)$/i, "").trim();
            return cleanChannel || title.split("-")[0].trim();
          })
        )].slice(0, 5); // Take top 5 unique artists

        // Search for songs by these artists
        const searchPromises = artists.flatMap(artist => [
          searchYouTube(`${artist} popular songs`, 4),
          searchYouTube(`${artist} best songs`, 4),
        ]);

        const results = await Promise.all(searchPromises);
        const allSongs = results.flat();

        // Filter out songs already in this playlist and liked songs
        const playlistVideoIds = new Set(currentPlaylist.songs.map(s => s.videoId));
        const likedVideoIds = new Set((liked || []).map(s => s.videoId));
        
        const filtered = allSongs.filter(song => 
          !playlistVideoIds.has(song.videoId) && !likedVideoIds.has(song.videoId)
        );

        // Remove duplicates and shuffle
        const unique = Array.from(
          new Map(filtered.map(song => [song.videoId, song])).values()
        );
        
        const shuffled = unique.sort(() => Math.random() - 0.5);
        setRecommendations(shuffled.slice(0, 12));
      } catch (error) {
        console.error("Error fetching playlist recommendations:", error);
        setRecommendations([]);
      } finally {
        setLoadingRecs(false);
      }
    };

    fetchRecommendations();
  }, [selectedPlaylist, currentPlaylist, liked]);

  return (
    <div className="pb-32 px-4 md:px-0">
      <div className="mb-4 md:mb-6 flex justify-between items-center gap-2">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl md:text-3xl font-bold mb-1 md:mb-2 flex items-center gap-2">
            Playlists <IoMusicalNotes className="text-accent text-xl md:text-2xl" />
          </h1>
          <p className="text-gray-400 text-xs md:text-sm">
            {playlists?.length || 0} {playlists?.length === 1 ? "playlist" : "playlists"}
          </p>
        </div>
        {!selectedPlaylist && (
          <motion.button
            onClick={() => setShowCreateModal(true)}
            className="bg-accent px-3 md:px-4 py-2 rounded-lg font-semibold text-black hover:bg-accent/90 flex items-center gap-1.5 md:gap-2 text-sm md:text-base shrink-0"
            whileTap={{ scale: 0.95 }}
          >
            <HiPlus className="text-lg md:text-xl" /> 
            <span className="hidden sm:inline">Create</span>
          </motion.button>
        )}
      </div>

      {/* Create Playlist Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#181818] p-6 rounded-xl w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold mb-4">Create New Playlist</h2>
              <form onSubmit={handleCreatePlaylist}>
                <input
                  type="text"
                  placeholder="Playlist name..."
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  className="w-full px-4 py-3 text-base bg-[#222] rounded-lg outline-none focus:ring-2 focus:ring-accent mb-4"
                  autoFocus
                />
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2.5 rounded-lg text-gray-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-accent px-6 py-2.5 rounded-lg font-semibold text-black disabled:opacity-50"
                    disabled={!newPlaylistName.trim()}
                  >
                    Create
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Playlists Grid */}
      {!playlists || playlists.length === 0 ? (
        <div className="text-center py-20">
          <IoMusicalNotes className="text-6xl mb-4 mx-auto text-gray-600" />
          <p className="text-gray-400 text-lg mb-2">No playlists yet</p>
          <p className="text-gray-500 text-sm">Create your first playlist to get started</p>
        </div>
      ) : (
        <div>
          {!selectedPlaylist ? (
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {playlists.map((playlist, idx) => (
                <motion.div
                  key={playlist.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-[#181818] p-3 sm:p-4 rounded-xl hover:bg-[#222] transition group relative"
                  whileHover={{ scale: 1.03 }}
                >
                  <div 
                    onClick={() => setSelectedPlaylist(playlist.id)}
                    className="cursor-pointer"
                  >
                    <div className="aspect-square bg-linear-to-br from-accent/40 to-purple-600/40 rounded-lg mb-2 sm:mb-3 flex items-center justify-center">
                      <HiMusicNote className="text-3xl sm:text-4xl md:text-5xl text-white/80" />
                    </div>
                    <h3 className="font-semibold truncate text-sm sm:text-base">{playlist.name}</h3>
                    <p className="text-xs text-gray-400 mb-2">
                      {playlist.songs.length} {playlist.songs.length === 1 ? "song" : "songs"}
                    </p>
                  </div>
                  
                  {/* Play All Button */}
                  {playlist.songs.length > 0 && (
                    <motion.button
                      onClick={(e) => {
                        e.stopPropagation();
                        playAll(playlist.songs);
                      }}
                      className="w-full bg-accent/20 hover:bg-accent/30 text-accent py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 mb-1"
                      whileTap={{ scale: 0.95 }}
                    >
                      <HiPlay className="text-base" /> Play All
                    </motion.button>
                  )}
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete playlist "${playlist.name}"?`)) {
                        deletePlaylist(playlist.id);
                      }
                    }}
                    className="absolute top-2 right-2 text-red-400 bg-black/70 backdrop-blur-sm rounded-full p-1.5 sm:p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-300"
                  >
                    <HiTrash className="text-sm sm:text-base" />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => setSelectedPlaylist(null)}
                  className="text-gray-400 hover:text-white flex items-center gap-2"
                >
                  <HiArrowLeft className="text-xl" /> Back to playlists
                </button>
                {currentPlaylist.songs.length > 0 && (
                  <motion.button
                    onClick={() => playAll(currentPlaylist.songs)}
                    className="bg-accent hover:bg-accent/90 text-black px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold flex items-center gap-2 text-sm sm:text-base"
                    whileTap={{ scale: 0.95 }}
                  >
                    <HiPlay className="text-xl" /> Play All
                  </motion.button>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold mb-4">{currentPlaylist.name}</h2>
              {currentPlaylist.songs.length === 0 ? (
                <p className="text-gray-400">This playlist is empty</p>
              ) : (
                <div className="space-y-2">
                  {currentPlaylist.songs.map((song, idx) => (
                    <motion.div
                      key={song.videoId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-[#181818] hover:bg-[#222] rounded-lg p-3 sm:p-4 flex items-center gap-3 sm:gap-4 group/playlistitem transition-colors"
                    >
                      {/* Index Number */}
                      <div className="w-8 text-center text-gray-400 font-medium shrink-0">
                        <span className="group-hover/playlistitem:hidden">{idx + 1}</span>
                        <motion.button
                          onClick={() => playAll(currentPlaylist.songs, idx)}
                          className="hidden group-hover/playlistitem:inline-flex items-center justify-center w-8 h-8 hover:text-accent transition-colors"
                          whileTap={{ scale: 0.9 }}
                          title={`Play from "${song.title}"`}
                        >
                          <HiPlay className="text-xl" />
                        </motion.button>
                      </div>

                      {/* Thumbnail */}
                      <img
                        src={song.thumbnail}
                        alt={song.title}
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-md object-cover shrink-0 cursor-pointer"
                        onClick={() => playAll(currentPlaylist.songs, idx)}
                      />

                      {/* Song Info */}
                      <div className="flex-1 min-w-0 cursor-pointer" onClick={() => playAll(currentPlaylist.songs, idx)}>
                        <h3 className="font-semibold text-sm sm:text-base truncate hover:text-accent transition-colors">
                          {song.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-400 truncate">{song.channel}</p>
                      </div>

                      {/* Duration (if available) */}
                      {song.duration && (
                        <div className="hidden sm:block text-sm text-gray-400 shrink-0">
                          {song.duration}
                        </div>
                      )}

                      {/* Delete Button */}
                      <motion.button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Remove "${song.title}" from this playlist?`)) {
                            removeFromPlaylist(selectedPlaylist, song.videoId);
                          }
                        }}
                        className="shrink-0 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover/playlistitem:opacity-100 p-2"
                        whileTap={{ scale: 0.9 }}
                        title="Remove from playlist"
                      >
                        <HiTrash className="text-xl" />
                      </motion.button>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Recommendations Section */}
              {currentPlaylist.songs.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
                    <HiSparkles className="text-accent" /> Recommended for this playlist
                  </h3>
                  
                  {loadingRecs ? (
                    <div className="space-y-2">
                      {[...Array(12)].map((_, i) => (
                        <div key={i} className="bg-[#181818] rounded-lg p-3 sm:p-4 animate-pulse flex items-center gap-3 sm:gap-4">
                          <div className="w-8 h-4 bg-gray-700 rounded"></div>
                          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gray-700 rounded-md"></div>
                          <div className="flex-1">
                            <div className="h-4 bg-gray-700 rounded mb-2"></div>
                            <div className="h-3 bg-gray-700 rounded w-2/3"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : recommendations.length > 0 ? (
                    <div className="space-y-2">
                      {recommendations.map((song, idx) => {
                        const isLiked = liked?.some((s) => s.videoId === song.videoId);
                        return (
                          <motion.div
                            key={song.videoId}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="bg-[#181818] hover:bg-[#222] rounded-lg p-3 sm:p-4 flex items-center gap-3 sm:gap-4 group/recitem transition-colors"
                          >
                            {/* Index Number */}
                            <div className="w-8 text-center text-gray-400 font-medium shrink-0">
                              <span className="group-hover/recitem:hidden">{idx + 1}</span>
                              <motion.button
                                onClick={() => play(song)}
                                className="hidden group-hover/recitem:inline-flex items-center justify-center w-8 h-8 hover:text-accent transition-colors"
                                whileTap={{ scale: 0.9 }}
                                title={`Play "${song.title}"`}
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

                            {/* Duration (if available) */}
                            {song.duration && (
                              <div className="hidden sm:block text-sm text-gray-400 shrink-0">
                                {song.duration}
                              </div>
                            )}

                            {/* Like Button */}
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLike(song);
                              }}
                              className={`shrink-0 ${isLiked ? "text-red-500" : "text-gray-400 hover:text-white"} transition-colors opacity-0 group-hover/recitem:opacity-100 p-2`}
                              whileTap={{ scale: 0.9 }}
                              title={isLiked ? "Unlike" : "Like"}
                            >
                              {isLiked ? <HiHeart className="text-xl" /> : <HiOutlineHeart className="text-xl" />}
                            </motion.button>

                            {/* More Options Button */}
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowMoreMenu(showMoreMenu === song.videoId ? null : song.videoId);
                              }}
                              className="shrink-0 text-gray-400 hover:text-white transition-colors opacity-0 group-hover/recitem:opacity-100 p-2"
                              whileTap={{ scale: 0.9 }}
                              title="More options"
                            >
                              <HiDotsVertical className="text-xl" />
                            </motion.button>
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-gray-400 text-center py-8">
                      No recommendations available at the moment
                    </p>
                  )}
                </div>
              )}

              {/* More Options Menu */}
              <AnimatePresence>
                {showMoreMenu && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 bg-black/50 z-50"
                      onClick={() => setShowMoreMenu(null)}
                    />
                    
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "100%" }}
                      transition={{ type: "spring", damping: 30, stiffness: 300 }}
                      className="fixed bottom-24 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-sm bg-[#282828] rounded-t-2xl md:rounded-2xl p-6 z-50"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-6 md:hidden"></div>
                      
                      <div className="space-y-2">
                        <button
                          onClick={() => {
                            const song = recommendations.find(s => s.videoId === showMoreMenu);
                            if (song) addToQueue(song);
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
                      className="fixed inset-0 bg-black/50 z-50"
                      onClick={() => setShowPlaylistMenu(null)}
                    />
                    
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "100%" }}
                      transition={{ type: "spring", damping: 30, stiffness: 300 }}
                      className="fixed bottom-24 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-sm bg-[#282828] rounded-t-2xl md:rounded-2xl p-6 z-50 max-h-[70vh] overflow-y-auto"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-6 md:hidden"></div>
                      <h3 className="text-xl font-bold mb-4">Add to Playlist</h3>
                      
                      <div className="space-y-2">
                        {playlists && playlists.length > 0 ? (
                          playlists.map((playlist) => (
                            <button
                              key={playlist.id}
                              onClick={() => {
                                const song = recommendations.find(s => s.videoId === showPlaylistMenu);
                                if (song) addToPlaylist(playlist.id, song);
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
            </div>
          )}
        </div>
      )}
    </div>
  );
}
