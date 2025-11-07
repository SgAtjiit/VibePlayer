import { useState, useEffect, useRef } from "react";
import { searchYouTube } from "../utils/youtube";
import { motion, AnimatePresence } from "framer-motion";
import { HiSearch, HiPlay, HiHeart, HiOutlineHeart, HiDotsVertical, HiPlus, HiCollection, HiClock, HiX } from "react-icons/hi";
import { usePlayer } from "../context/PlayerContext";
import axios from "axios";

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(null);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const inputRef = useRef(null);
  const { play, liked, toggleLike, addToQueue, playlists, addToPlaylist } = usePlayer();

  // Load search history from localStorage
  useEffect(() => {
    const history = JSON.parse(localStorage.getItem("searchHistory") || "[]");
    setSearchHistory(history);
  }, []);

  // Save search to history
  const saveToHistory = (searchTerm) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    
    const newHistory = [trimmed, ...searchHistory.filter(h => h !== trimmed)].slice(0, 10);
    setSearchHistory(newHistory);
    localStorage.setItem("searchHistory", JSON.stringify(newHistory));
  };

  // Clear search history
  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("searchHistory");
  };

  // Fetch YouTube autocomplete suggestions
  const fetchSuggestions = async (searchTerm) => {
    if (!searchTerm.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      // Using a CORS-friendly approach - just filter from history for now
      // YouTube's direct API needs CORS proxy which may not work reliably
      const historySuggestions = searchHistory
        .filter(h => h.toLowerCase().includes(searchTerm.toLowerCase()))
        .slice(0, 5);
      
      setSuggestions(historySuggestions.map(s => ({ text: s, isHistory: true })));
    } catch (error) {
      // Fallback to just history
      const historySuggestions = searchHistory
        .filter(h => h.toLowerCase().includes(searchTerm.toLowerCase()))
        .map(s => ({ text: s, isHistory: true }));
      setSuggestions(historySuggestions.slice(0, 5));
    }
  };

  // Handle query change with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) {
        fetchSuggestions(query);
      } else {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, searchHistory]);

  const handleSearch = async (e, searchTerm = query) => {
    if (e) e.preventDefault();
    const term = searchTerm.trim();
    if (!term) return;
    
    setShowSuggestions(false);
    setLoading(true);
    setSearched(true);
    saveToHistory(term);
    setQuery(term);
    
    const data = await searchYouTube(term);
    setResults(data);
    setLoading(false);
  };

  const handleSuggestionClick = (suggestion) => {
    handleSearch(null, suggestion.text);
  };

  return (
    <div className="flex flex-col gap-6 pb-32">
      <div className="sticky top-0 bg-[#0f0f0f] py-4 z-10">
        <form onSubmit={handleSearch} className="flex gap-2 relative">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              className="w-full px-4 py-3 bg-[#222] rounded-lg text-white outline-none focus:ring-2 focus:ring-accent transition text-base"
              type="text"
              placeholder="Search for songs, artists, or albums..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            />
            
            {/* Search Suggestions Dropdown */}
            <AnimatePresence>
              {showSuggestions && (query || searchHistory.length > 0) && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full mt-2 w-full bg-[#282828] rounded-lg shadow-2xl overflow-hidden z-20"
                >
                  {/* Search History (when no query) */}
                  {!query && searchHistory.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700">
                        <span className="text-xs text-gray-400 font-semibold">Recent Searches</span>
                        <button
                          onClick={clearHistory}
                          className="text-xs text-accent hover:text-accent/80"
                        >
                          Clear
                        </button>
                      </div>
                      {searchHistory.map((item, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSuggestionClick({ text: item, isHistory: true })}
                          className="w-full px-4 py-3 hover:bg-[#333] transition text-left flex items-center gap-3 group"
                        >
                          <HiClock className="text-gray-400 shrink-0 text-lg group-hover:text-accent transition-colors" />
                          <span className="flex-1 truncate">{item}</span>
                          <HiX className="text-gray-600 hover:text-red-400 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                              e.stopPropagation();
                              const newHistory = searchHistory.filter((_, i) => i !== idx);
                              setSearchHistory(newHistory);
                              localStorage.setItem("searchHistory", JSON.stringify(newHistory));
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Suggestions (when typing) */}
                  {query && suggestions.length > 0 && (
                    <div>
                      {suggestions.map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="w-full px-4 py-3 hover:bg-[#333] transition text-left flex items-center gap-3 group"
                        >
                          <HiClock className="text-gray-400 shrink-0 text-lg group-hover:text-accent transition-colors" />
                          <span className="flex-1 truncate">{suggestion.text}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <motion.button
            type="submit"
            className="bg-accent px-6 py-3 rounded-lg font-semibold text-black hover:bg-accent/90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            whileTap={{ scale: 0.95 }}
            disabled={loading || !query.trim()}
          >
            {loading ? "..." : <HiSearch className="text-xl" />}
          </motion.button>
        </form>
      </div>

      {loading && (
        <div className="space-y-2">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-[#181818] p-4 rounded-lg animate-pulse flex items-center gap-4">
              <div className="w-14 h-14 bg-gray-700 rounded-md shrink-0"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-700 rounded mb-2 w-3/4"></div>
                <div className="h-3 bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No results found for "{query}"</p>
          <p className="text-gray-500 text-sm mt-2">Try different keywords</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Top Results</h2>
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {results.map((song, idx) => {
              const isLiked = liked.some((s) => s.videoId === song.videoId);
              
              return (
                <motion.div
                  key={song.videoId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="bg-[#181818] hover:bg-[#222] rounded-lg p-3 sm:p-4 flex items-center gap-3 sm:gap-4 group/searchitem transition-colors"
                >
                  {/* Index Number / Play Button */}
                  <div className="w-8 text-center text-gray-400 font-medium shrink-0">
                    <span className="group-hover/searchitem:hidden">{idx + 1}</span>
                    <motion.button
                      onClick={() => play(song)}
                      className="hidden group-hover/searchitem:inline-flex items-center justify-center w-8 h-8 hover:text-accent transition-colors"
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
                    {/* Like Button */}
                    <motion.button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLike(song);
                      }}
                      className={`p-2 transition-colors ${
                        isLiked ? "text-red-500" : "text-gray-400 hover:text-white"
                      }`}
                      whileTap={{ scale: 0.9 }}
                      title={isLiked ? "Unlike" : "Like"}
                    >
                      {isLiked ? (
                        <HiHeart className="text-xl" />
                      ) : (
                        <HiOutlineHeart className="text-xl" />
                      )}
                    </motion.button>

                    {/* More Options Button */}
                    <motion.button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowMoreMenu(showMoreMenu === song.videoId ? null : song.videoId);
                      }}
                      className="p-2 text-gray-400 hover:text-white transition-colors opacity-0 group-hover/searchitem:opacity-100"
                      whileTap={{ scale: 0.9 }}
                      title="More options"
                    >
                      <HiDotsVertical className="text-xl" />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* More Options Menu */}
          <AnimatePresence>
            {showMoreMenu && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 z-40"
                  onClick={() => setShowMoreMenu(null)}
                />
                
                {/* Bottom Sheet Menu */}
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
                        const song = results.find(s => s.videoId === showMoreMenu);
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
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 z-40"
                  onClick={() => setShowPlaylistMenu(null)}
                />
                
                {/* Bottom Sheet Menu */}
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
                            const song = results.find(s => s.videoId === showPlaylistMenu);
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
        </div>
      )}
    </div>
  );
}
