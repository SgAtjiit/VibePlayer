// src/components/PlayerBar.jsx
import { useEffect, useState } from "react";
import YouTube from "react-youtube";
import { motion, AnimatePresence } from "framer-motion";
import { usePlayer } from "../context/PlayerContext";
import { 
  HiPlay, 
  HiPause, 
  HiRewind, 
  HiFastForward,
  HiVolumeUp,
  HiRefresh,
  HiSwitchHorizontal,
  HiDotsVertical,
  HiHeart,
  HiOutlineHeart,
  HiPlus,
  HiCollection
} from "react-icons/hi";
import { IoRepeat, IoRepeatOutline, IoShuffle, IoShuffleOutline } from "react-icons/io5";
import { BiSkipNext, BiSkipPrevious } from "react-icons/bi";

function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
}

export default function PlayerBar() {
  const {
    current,
    isPlaying,
    pause,
    resume,
    next,
    prev,
    playerRef,
    shuffle,
    toggleShuffle,
    repeat,
    toggleRepeat,
    liked,
    toggleLike,
    addToQueue,
    playlists,
    addToPlaylist,
  } = usePlayer();

  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolume] = useState(50);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [savedPosition, setSavedPosition] = useState(0);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);

  const isLiked = current && liked.some((s) => s.videoId === current.videoId);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.target.tagName === "INPUT") return; // Don't trigger if typing in input
      
      switch (e.code) {
        case "Space":
          e.preventDefault();
          handlePlayPause();
          break;
        case "ArrowRight":
          e.preventDefault();
          next();
          break;
        case "ArrowLeft":
          e.preventDefault();
          prev();
          break;
        case "KeyS":
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            toggleShuffle();
          }
          break;
        case "KeyR":
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            toggleRepeat();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isPlaying, current]);

  // Handle screen resize - save position before changing view
  useEffect(() => {
    const handleResize = () => {
      // Save current playback position before resize
      if (playerRef.current && current) {
        const currentTime = playerRef.current.getCurrentTime?.() || 0;
        if (currentTime > 0) {
          setSavedPosition(currentTime);
        }
      }
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [current]);

  // Update progress every second
  useEffect(() => {
    const interval = setInterval(() => {
      if (playerRef.current && isPlaying) {
        const time = playerRef.current.getCurrentTime?.() || 0;
        const dur = playerRef.current.getDuration?.() || 0;
        setElapsed(time);
        setDuration(dur);
        setProgress((time / dur) * 100 || 0);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleReady = (event) => {
    playerRef.current = event.target;
    event.target.setVolume(volume);
    
    // Restore saved position if exists (from resize)
    if (savedPosition > 0) {
      event.target.seekTo(savedPosition, true);
      setSavedPosition(0);
      if (isPlaying) {
        event.target.playVideo();
      }
    } else if (!isPlaying) {
      // Only pause if no saved position and not playing
      event.target.pauseVideo();
    }
  };

  const handleStateChange = (event) => {
    // YouTube player state codes:
    // -1 = unstarted, 0 = ended, 1 = playing, 2 = paused, 3 = buffering, 5 = video cued
    const state = event.data;
    
    // Sync isPlaying state with actual player state
    if (state === 1 && !isPlaying) {
      // Player started playing but UI shows paused - pause it
      event.target.pauseVideo();
    } else if (state === 2 && isPlaying) {
      // Player paused but UI shows playing - play it
      event.target.playVideo();
    }
  };

  const handlePlayPause = () => {
    if (!current) return;
    isPlaying ? pause() : resume();
  };

  const handleSeek = (e) => {
    const pct = e.target.value;
    const newTime = (pct / 100) * duration;
    playerRef.current?.seekTo(newTime, true);
    setProgress(pct);
  };

  const handleVolume = (e) => {
    const vol = parseInt(e.target.value);
    setVolume(vol);
    playerRef.current?.setVolume(vol);
  };

  // MINI PLAYER VIEW
  if (isMobile) {
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-[#181818] border-t border-gray-800 z-30">
        {/* Compact View */}
        <div className="px-3 py-2">
          {current && (
            <>
              {/* Progress Bar */}
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleSeek}
                className="w-full h-1 accent-accent cursor-pointer mb-2"
              />
              
              {/* Main Controls Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <img
                    src={current.thumbnail}
                    alt={current.title}
                    className="w-11 h-11 rounded-md shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate leading-tight">{current.title}</p>
                    <p className="text-[10px] text-gray-400 truncate">{current.channel}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <motion.button
                      onClick={() => toggleLike(current)}
                      className={`text-base ${isLiked ? "text-accent" : "text-gray-400"} p-1`}
                      whileTap={{ scale: 0.9 }}
                    >
                      {isLiked ? <HiHeart /> : <HiOutlineHeart />}
                    </motion.button>
                    <motion.button
                      onClick={() => setShowMoreMenu(!showMoreMenu)}
                      className="text-base text-gray-400 hover:text-white p-1"
                      whileTap={{ scale: 0.9 }}
                    >
                      <HiDotsVertical />
                    </motion.button>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <motion.button
                    onClick={toggleShuffle}
                    className={`text-sm ${shuffle ? "text-accent" : "text-gray-400"} p-1.5`}
                    whileTap={{ scale: 0.9 }}
                  >
                    {shuffle ? <IoShuffle /> : <IoShuffleOutline />}
                  </motion.button>
                  <motion.button
                    onClick={prev}
                    className="text-lg hover:text-accent p-1.5"
                    whileTap={{ scale: 0.9 }}
                  >
                    <BiSkipPrevious />
                  </motion.button>
                  <motion.button
                    onClick={handlePlayPause}
                    className="text-2xl hover:text-accent p-1.5"
                    whileTap={{ scale: 0.85 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    {isPlaying ? <HiPause /> : <HiPlay />}
                  </motion.button>
                  <motion.button
                    onClick={next}
                    className="text-lg hover:text-accent p-1.5"
                    whileTap={{ scale: 0.9 }}
                  >
                    <BiSkipNext />
                  </motion.button>
                  <motion.button
                    onClick={toggleRepeat}
                    className={`text-sm ${repeat !== "off" ? "text-accent" : "text-gray-400"} p-1.5`}
                    whileTap={{ scale: 0.9 }}
                  >
                    {repeat === "one" ? <IoRepeat /> : <IoRepeatOutline />}
                  </motion.button>
                </div>
              </div>

              {/* Time Display */}
              <div className="flex justify-between items-center text-[10px] text-gray-400 mt-1">
                <span>{formatTime(elapsed)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </>
          )}

          {!current && (
            <div className="py-2 text-center">
              <p className="text-gray-500 text-xs">No song playing</p>
            </div>
          )}
        </div>

        {current && (
          <div className="hidden">
            <YouTube
              key={current.videoId}
              videoId={current.videoId}
              opts={{
                height: "0",
                width: "0",
                playerVars: { autoplay: isPlaying ? 1 : 0 },
              }}
              onReady={handleReady}
              onEnd={next}
              onStateChange={handleStateChange}
            />
          </div>
        )}
      </div>
    );
  }

  // FULL PLAYER VIEW (desktop)
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#181818] border-t border-gray-800 h-24 flex items-center justify-between px-6">
      {/* Left: Song info */}
      <div className="flex items-center gap-3 w-1/4">
        {current ? (
          <>
            <img
              src={current.thumbnail}
              alt={current.title}
              className="w-14 h-14 rounded-md"
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{current.title}</p>
              <p className="text-gray-400 text-xs truncate">{current.channel}</p>
            </div>
          </>
        ) : (
          <p className="text-gray-500">No song playing</p>
        )}
      </div>

      {/* Center: Controls + Progress */}
      <div className="flex flex-col items-center w-2/4">
        <div className="flex gap-5 items-center mb-1">
          <motion.button
            onClick={toggleShuffle}
            className={`text-xl ${shuffle ? "text-accent" : "text-gray-400"} hover:text-white`}
            whileTap={{ scale: 0.9 }}
            title="Toggle Shuffle (Ctrl+S)"
          >
            {shuffle ? <IoShuffle /> : <IoShuffleOutline />}
          </motion.button>
          <button onClick={prev} className="text-2xl hover:text-accent" title="Previous (←)">
            <BiSkipPrevious />
          </button>
          <motion.button
            onClick={handlePlayPause}
            className="text-4xl hover:text-accent"
            whileTap={{ scale: 0.8 }}
            whileHover={{ scale: 1.1 }}
            title="Play/Pause (Space)"
          >
            {isPlaying ? <HiPause /> : <HiPlay />}
          </motion.button>
          <button onClick={next} className="text-2xl hover:text-accent" title="Next (→)">
            <BiSkipNext />
          </button>
          <motion.button
            onClick={toggleRepeat}
            className={`text-xl ${repeat !== "off" ? "text-accent" : "text-gray-400"} hover:text-white`}
            whileTap={{ scale: 0.9 }}
            title={`Repeat: ${repeat} (Ctrl+R)`}
          >
            {repeat === "one" ? <IoRepeat /> : <IoRepeatOutline />}
          </motion.button>
        </div>

        {/* Progress bar + time */}
        <div className="flex items-center gap-2 w-full justify-center text-xs text-gray-400">
          <span>{formatTime(elapsed)}</span>
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={handleSeek}
            className="w-64 accent-accent cursor-pointer"
          />
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Volume + Actions */}
      <div className="flex items-center gap-4 w-1/4 justify-end">
        <HiVolumeUp className="text-xl text-gray-400" />
        <input
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={handleVolume}
          className="w-28 accent-accent cursor-pointer"
        />
        
        {/* Like and More Options */}
        {current && (
          <div className="flex items-center gap-2 ml-2 border-l border-gray-700 pl-4">
            <motion.button
              onClick={() => toggleLike(current)}
              className={`${isLiked ? "text-red-500" : "text-gray-400 hover:text-white"} transition-colors`}
              whileTap={{ scale: 0.9 }}
              title={isLiked ? "Unlike" : "Like"}
            >
              {isLiked ? <HiHeart className="text-xl" /> : <HiOutlineHeart className="text-xl" />}
            </motion.button>
            <motion.button
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="text-gray-400 hover:text-white transition-colors relative"
              whileTap={{ scale: 0.9 }}
              title="More options"
            >
              <HiDotsVertical className="text-xl" />
            </motion.button>
          </div>
        )}
      </div>

      {/* Hidden YouTube iframe */}
      {current && (
        <div className="hidden">
          <YouTube
            key={current.videoId}
            videoId={current.videoId}
            opts={{
              height: "0",
              width: "0",
              playerVars: { autoplay: isPlaying ? 1 : 0 },
            }}
            onReady={handleReady}
            onEnd={next}
            onStateChange={handleStateChange}
          />
        </div>
      )}

      {/* More Options Menu */}
      <AnimatePresence mode="wait">
        {showMoreMenu && current && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setShowMoreMenu(false)}
            />
            
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-24 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-sm bg-[#282828] rounded-t-2xl md:rounded-2xl p-6 z-50 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-6 md:hidden"></div>
              
              <div className="space-y-2">
                <motion.button
                  onClick={() => {
                    addToQueue(current);
                    setShowMoreMenu(false);
                  }}
                  className="w-full flex items-center gap-4 p-3 hover:bg-[#333] rounded-lg transition text-left"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <HiPlus className="text-2xl" />
                  <span className="text-base">Add to Queue</span>
                </motion.button>
                
                <motion.button
                  onClick={() => {
                    setShowMoreMenu(false);
                    setTimeout(() => setShowPlaylistMenu(true), 200);
                  }}
                  className="w-full flex items-center gap-4 p-3 hover:bg-[#333] rounded-lg transition text-left"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <HiCollection className="text-2xl" />
                  <span className="text-base">Add to Playlist</span>
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Playlist Selection Menu */}
      <AnimatePresence mode="wait">
        {showPlaylistMenu && current && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setShowPlaylistMenu(false)}
            />
            
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-24 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-sm bg-[#282828] rounded-t-2xl md:rounded-2xl p-6 z-50 max-h-[70vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-6 md:hidden"></div>
              
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Add to Playlist</h3>
                <motion.button
                  onClick={() => {
                    setShowPlaylistMenu(false);
                    setTimeout(() => setShowMoreMenu(true), 200);
                  }}
                  className="text-gray-400 hover:text-white text-sm"
                  whileTap={{ scale: 0.95 }}
                >
                  ← Back
                </motion.button>
              </div>
              
              <div className="space-y-2">
                {playlists && playlists.length > 0 ? (
                  playlists.map((playlist, idx) => (
                    <motion.button
                      key={playlist.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => {
                        addToPlaylist(playlist.id, current);
                        setShowPlaylistMenu(false);
                      }}
                      className="w-full flex items-center gap-4 p-3 hover:bg-[#333] rounded-lg transition text-left"
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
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
                    </motion.button>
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
  );
}
