import axios from "axios";

const API_KEY = import.meta.env.VITE_YT_API_KEY;

export async function searchYouTube(query) {
  if (!query) return [];
  const url = "https://www.googleapis.com/youtube/v3/search";
  const { data } = await axios.get(url, {
    params: {
      part: "snippet",
      q: query,
      type: "video",
      maxResults: 20,
      key: API_KEY,
    },
  });

  return data.items.map((item) => ({
    videoId: item.id.videoId,
    title: item.snippet.title,
    channel: item.snippet.channelTitle,
    thumbnail: item.snippet.thumbnails.medium.url,
  }));
}
