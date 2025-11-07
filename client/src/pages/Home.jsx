import { usePlayer } from "../context/PlayerContext";
import { motion } from "framer-motion";
import { HiPlay, HiHeart, HiCollection, HiSparkles } from "react-icons/hi";
import { IoMusicalNotes } from "react-icons/io5";
import { useState, useEffect } from "react";
import { searchYouTube } from "../utils/youtube";

export default function Home() {
  const { liked, playlists, playAll, play, queue } = usePlayer();
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  // Generate recommendations based on user's music taste
  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoadingRecs(true);
      
      try {
        // Strategy: Get recommendations based on:
        // 1. Artists from liked songs
        // 2. Popular/trending music
        // 3. Genre-based suggestions
        
        const recommendationQueries = [];
        
        // Extract unique artists from liked songs
        if (liked.length > 0) {
          const artists = [...new Set(liked.map(song => song.channel))].slice(0, 3);
          artists.forEach(artist => {
            recommendationQueries.push(`${artist} popular songs`);
          });
        }
        
        // Add trending/popular music queries
        const trendingQueries = [
          "trending music 2024",
          "top hits 2024",
          "viral songs",
          "popular music now"
        ];
        
        // Pick queries based on what user has
        const queries = liked.length > 0 
          ? [...recommendationQueries.slice(0, 2), ...trendingQueries.slice(0, 1)]
          : trendingQueries.slice(0, 3);
        
        // Fetch recommendations
        const results = await Promise.all(
          queries.map(q => searchYouTube(q))
        );
        
        // Flatten and deduplicate
        const allSongs = results.flat();
        const uniqueSongs = allSongs.filter((song, index, self) => 
          index === self.findIndex(s => s.videoId === song.videoId) &&
          !liked.some(l => l.videoId === song.videoId) &&
          !queue.some(q => q.videoId === song.videoId)
        );
        
        // Shuffle and limit to 12
        const shuffled = uniqueSongs.sort(() => Math.random() - 0.5).slice(0, 12);
        setRecommendations(shuffled);
      } catch (error) {
        console.error("Failed to fetch recommendations:", error);
      } finally {
        setLoadingRecs(false);
      }
    };

    // Only fetch if we don't have recommendations yet
    if (recommendations.length === 0) {
      fetchRecommendations();
    }
  }, [liked, queue]);

  return (
    <div className="pb-32 px-4 md:px-0">
      <h1 className="text-3xl md:text-4xl font-bold mb-6 md:mb-8">Home</h1>

      {/* Liked Songs Section */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <h2 className="text-xl md:text-2xl font-bold">Liked Songs</h2>
          {liked.length > 0 && (
            <button
              onClick={() => playAll(liked)}
              className="text-sm text-accent hover:text-accent/80 transition-colors font-medium"
            >
              See all
            </button>
          )}
        </div>

        {liked.length === 0 ? (
          <div className="bg-[#181818] rounded-xl p-6 md:p-8 text-center">
            <HiHeart className="text-4xl md:text-5xl mx-auto mb-2 md:mb-3 text-gray-600" />
            <p className="text-gray-400 text-sm md:text-base">No liked songs yet</p>
            <p className="text-xs md:text-sm text-gray-500 mt-1">Songs you like will appear here</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
            {liked.slice(0, 6).map((song, idx) => (
              <motion.div
                key={song.videoId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-[#181818] p-2.5 md:p-3 rounded-xl hover:bg-[#222] transition group cursor-pointer"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => playAll(liked, idx)}
              >
                <div className="relative mb-2 md:mb-3">
                  <img
                    src={song.thumbnail}
                    alt={song.title}
                    className="rounded-lg w-full aspect-square object-cover"
                  />
                  <motion.div
                    className="absolute bottom-2 right-2 bg-accent text-black w-8 h-8 md:w-10 md:h-10 rounded-full opacity-0 group-hover:opacity-100 shadow-lg flex items-center justify-center"
                    whileHover={{ scale: 1.1 }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0 }}
                    whileInView={{ opacity: 0 }}
                  >
                    <HiPlay className="text-lg md:text-xl ml-0.5" />
                  </motion.div>
                </div>
                <h3 className="font-semibold text-xs md:text-sm truncate leading-tight">{song.title}</h3>
                <p className="text-[10px] md:text-xs text-gray-400 truncate mt-0.5">{song.channel}</p>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Playlists Section */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <h2 className="text-xl md:text-2xl font-bold">Your Playlists</h2>
          {playlists && playlists.length > 0 && (
            <button className="text-sm text-accent hover:text-accent/80 transition-colors font-medium">
              See all
            </button>
          )}
        </div>

        {!playlists || playlists.length === 0 ? (
          <div className="bg-[#181818] rounded-xl p-6 md:p-8 text-center">
            <HiCollection className="text-4xl md:text-5xl mx-auto mb-2 md:mb-3 text-gray-600" />
            <p className="text-gray-400 text-sm md:text-base">No playlists yet</p>
            <p className="text-xs md:text-sm text-gray-500 mt-1">Create your first playlist to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
            {playlists.slice(0, 6).map((playlist, idx) => (
              <motion.div
                key={playlist.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-[#181818] p-2.5 md:p-3 rounded-xl hover:bg-[#222] transition group cursor-pointer relative"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="relative mb-2 md:mb-3">
                  <div className="aspect-square bg-linear-to-br from-accent/40 to-purple-600/40 rounded-lg flex items-center justify-center">
                    <IoMusicalNotes className="text-4xl md:text-5xl text-white/80" />
                  </div>
                  {playlist.songs.length > 0 && (
                    <motion.button
                      onClick={(e) => {
                        e.stopPropagation();
                        playAll(playlist.songs);
                      }}
                      className="absolute bottom-2 right-2 bg-accent text-black w-8 h-8 md:w-10 md:h-10 rounded-full opacity-0 group-hover:opacity-100 shadow-lg flex items-center justify-center"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <HiPlay className="text-lg md:text-xl ml-0.5" />
                    </motion.button>
                  )}
                </div>
                <h3 className="font-semibold text-xs md:text-sm truncate leading-tight">{playlist.name}</h3>
                <p className="text-[10px] md:text-xs text-gray-400 mt-0.5">
                  {playlist.songs.length} {playlist.songs.length === 1 ? "song" : "songs"}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Recommendations Section */}
      <section>
        <div className="flex items-center gap-2 mb-3 md:mb-4">
          <HiSparkles className="text-accent text-xl md:text-2xl" />
          <h2 className="text-xl md:text-2xl font-bold">
            {liked.length > 0 ? "Recommended for You" : "Trending Now"}
          </h2>
        </div>

        {loadingRecs ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-[#181818] p-2.5 md:p-3 rounded-xl animate-pulse">
                <div className="aspect-square bg-gray-700 rounded-lg mb-2 md:mb-3"></div>
                <div className="h-3 md:h-4 bg-gray-700 rounded mb-1.5 md:mb-2"></div>
                <div className="h-2 md:h-3 bg-gray-700 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : recommendations.length === 0 ? (
          <div className="bg-[#181818] rounded-xl p-6 md:p-8 text-center">
            <HiSparkles className="text-4xl md:text-5xl mx-auto mb-2 md:mb-3 text-gray-600" />
            <p className="text-gray-400 text-sm md:text-base">No recommendations yet</p>
            <p className="text-xs md:text-sm text-gray-500 mt-1">Like some songs to get personalized recommendations</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
            {recommendations.map((song, idx) => (
              <motion.div
                key={song.videoId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-[#181818] p-2.5 md:p-3 rounded-xl hover:bg-[#222] transition group cursor-pointer"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => play(song)}
              >
                <div className="relative mb-2 md:mb-3">
                  <img
                    src={song.thumbnail}
                    alt={song.title}
                    className="rounded-lg w-full aspect-square object-cover"
                  />
                  <motion.div
                    className="absolute bottom-2 right-2 bg-accent text-black w-8 h-8 md:w-10 md:h-10 rounded-full opacity-0 group-hover:opacity-100 shadow-lg flex items-center justify-center"
                    whileHover={{ scale: 1.1 }}
                  >
                    <HiPlay className="text-lg md:text-xl ml-0.5" />
                  </motion.div>
                </div>
                <h3 className="font-semibold text-xs md:text-sm truncate leading-tight">{song.title}</h3>
                <p className="text-[10px] md:text-xs text-gray-400 truncate mt-0.5">{song.channel}</p>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
