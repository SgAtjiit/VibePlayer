import { createContext, useContext, useRef, useState, useEffect } from "react";
import { save, load } from "../utils/storage";

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const [queue, setQueue] = useState(load("queue"));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [liked, setLiked] = useState(load("liked"));
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState("off"); // "off", "all", "one"
  const [history, setHistory] = useState([]);
  const [playlists, setPlaylists] = useState(load("playlists") || []);
  const playerRef = useRef(null);

  const current = queue[currentIndex] || null;

  // Persist to localStorage
  useEffect(() => save("queue", queue), [queue]);
  useEffect(() => save("liked", liked), [liked]);
  useEffect(() => save("playlists", playlists), [playlists]);

  const play = (track) => {
    const existing = queue.findIndex((t) => t.videoId === track.videoId);
    if (existing !== -1) setCurrentIndex(existing);
    else {
      setQueue([...queue, track]);
      setCurrentIndex(queue.length);
    }
    setIsPlaying(true);
  };

  const playAll = (tracks, startIndex = 0) => {
    if (!tracks || tracks.length === 0) return;
    setQueue(tracks);
    setCurrentIndex(startIndex);
    setIsPlaying(true);
    setHistory([]);
  };

  const addToQueue = (track) => {
    setQueue([...queue, track]);
  };

  const reorderQueue = (fromIndex, toIndex) => {
    const newQueue = [...queue];
    const [movedItem] = newQueue.splice(fromIndex, 1);
    newQueue.splice(toIndex, 0, movedItem);
    
    // Update current index if needed
    if (fromIndex === currentIndex) {
      setCurrentIndex(toIndex);
    } else if (fromIndex < currentIndex && toIndex >= currentIndex) {
      setCurrentIndex(currentIndex - 1);
    } else if (fromIndex > currentIndex && toIndex <= currentIndex) {
      setCurrentIndex(currentIndex + 1);
    }
    
    setQueue(newQueue);
  };

  const pause = () => {
    playerRef.current?.pauseVideo();
    setIsPlaying(false);
  };

  const resume = () => {
    playerRef.current?.playVideo();
    setIsPlaying(true);
  };

  const next = () => {
    if (repeat === "one") {
      playerRef.current?.seekTo(0);
      playerRef.current?.playVideo();
      return;
    }

    if (shuffle) {
      const availableIndices = queue
        .map((_, i) => i)
        .filter((i) => i !== currentIndex);
      if (availableIndices.length > 0) {
        const randomIndex =
          availableIndices[Math.floor(Math.random() * availableIndices.length)];
        setHistory((h) => [...h, currentIndex]);
        setCurrentIndex(randomIndex);
        setIsPlaying(true);
      }
    } else if (currentIndex < queue.length - 1) {
      setHistory((h) => [...h, currentIndex]);
      setCurrentIndex((i) => i + 1);
      setIsPlaying(true);
    } else if (repeat === "all") {
      setHistory((h) => [...h, currentIndex]);
      setCurrentIndex(0);
      setIsPlaying(true);
    }
  };

  const prev = () => {
    if (history.length > 0) {
      const lastIndex = history[history.length - 1];
      setHistory((h) => h.slice(0, -1));
      setCurrentIndex(lastIndex);
      setIsPlaying(true);
    } else if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setIsPlaying(true);
    }
  };

  const removeFromQueue = (index) => {
    const newQueue = queue.filter((_, i) => i !== index);
    setQueue(newQueue);
    if (index < currentIndex) {
      setCurrentIndex((i) => i - 1);
    } else if (index === currentIndex && newQueue.length > 0) {
      setCurrentIndex((i) => Math.min(i, newQueue.length - 1));
    }
  };

  const clearQueue = () => {
    setQueue([]);
    setCurrentIndex(0);
    setIsPlaying(false);
  };

  const toggleShuffle = () => {
    setShuffle((s) => !s);
    setHistory([]);
  };

  const toggleRepeat = () => {
    setRepeat((r) => {
      if (r === "off") return "all";
      if (r === "all") return "one";
      return "off";
    });
  };

  const createPlaylist = (name) => {
    const newPlaylist = {
      id: Date.now().toString(),
      name,
      songs: [],
      createdAt: new Date().toISOString(),
    };
    setPlaylists((prev) => [...prev, newPlaylist]);
  };

  const deletePlaylist = (playlistId) => {
    setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
  };

  const addToPlaylist = (playlistId, song) => {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId
          ? {
              ...p,
              songs: p.songs.some((s) => s.videoId === song.videoId)
                ? p.songs
                : [...p.songs, song],
            }
          : p
      )
    );
  };

  const removeFromPlaylist = (playlistId, songId) => {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId
          ? { ...p, songs: p.songs.filter((s) => s.videoId !== songId) }
          : p
      )
    );
  };

  const toggleLike = (track) => {
    setLiked((prev) =>
      prev.some((t) => t.videoId === track.videoId)
        ? prev.filter((t) => t.videoId !== track.videoId)
        : [...prev, track]
    );
  };

  return (
    <PlayerContext.Provider
      value={{
        queue,
        current,
        currentIndex,
        isPlaying,
        play,
        playAll,
        addToQueue,
        pause,
        resume,
        next,
        prev,
        liked,
        toggleLike,
        playerRef,
        shuffle,
        toggleShuffle,
        repeat,
        toggleRepeat,
        removeFromQueue,
        reorderQueue,
        clearQueue,
        playlists,
        createPlaylist,
        deletePlaylist,
        addToPlaylist,
        removeFromPlaylist,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
