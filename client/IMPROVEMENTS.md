# 🎵 VibePlayer - Enhanced Spotify Clone

A modern, feature-rich music player built with React, Vite, and YouTube API.

## ✨ New Features & Improvements

### 🎮 Enhanced Player Controls
- **Shuffle Mode**: Randomize playback with visual indicator
- **Repeat Modes**: Off, Repeat All, Repeat One
- **Keyboard Shortcuts**:
  - `Space`: Play/Pause
  - `← →`: Previous/Next track
  - `Ctrl/Cmd + S`: Toggle Shuffle
  - `Ctrl/Cmd + R`: Toggle Repeat

### 📚 Playlist Management
- Create custom playlists
- Add/remove songs from playlists
- Delete playlists
- Organized playlist view

### 🎯 Queue Management
- View entire queue with track numbers
- Remove individual tracks from queue
- Clear entire queue
- Visual indicator for currently playing track
- Smooth animations for queue changes

### 🎨 UI/UX Improvements
- **Loading States**: Skeleton screens while searching
- **Animations**: Smooth transitions with Framer Motion
- **Visual Feedback**: 
  - Currently playing track indicator
  - Hover effects on all interactive elements
  - Pulsing animation on active track
- **Custom Scrollbar**: Styled scrollbars matching the theme
- **Empty States**: Helpful messages when no content
- **Responsive Design**: Optimized for desktop and mobile

### 🔍 Enhanced Search
- Improved search bar with focus states
- Loading skeletons while fetching results
- Empty state messaging
- Disabled search button when query is empty
- Staggered animation for search results

### 💚 Better Library
- Song count display
- Improved empty state
- Uses same SongCard component for consistency
- Staggered animations

### 🎵 Improved Song Cards
- Add to playlist button (➕)
- Like/Unlike button with better visibility
- Visual indicator for currently playing song
- Hover effects with scale animation
- Dropdown menu for playlist selection

### 🎨 Visual Polish
- Custom CSS variables for accent color
- Smooth transitions on all elements
- Custom scrollbar styling
- Better contrast and readability
- Consistent spacing and alignment

### 🐛 Bug Fixes
- Fixed filename casing issue (Playerbar.jsx)
- Fixed duplicate page rendering in App.jsx and Sidebar.jsx
- Improved state management
- Better error handling

## 🚀 Getting Started

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file with your YouTube API key:
```
VITE_YT_API_KEY=your_api_key_here
```

3. Run the development server:
```bash
npm run dev
```

## 🎹 Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Space` | Play/Pause |
| `←` | Previous track |
| `→` | Next track |
| `Ctrl/Cmd + S` | Toggle Shuffle |
| `Ctrl/Cmd + R` | Toggle Repeat |

## 🛠️ Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool
- **Tailwind CSS 4** - Styling
- **Framer Motion** - Animations
- **YouTube API** - Music source
- **React YouTube** - YouTube player integration
- **Axios** - HTTP client

## 📱 Features

- 🔍 Search for songs via YouTube
- 🎵 Queue management
- 💚 Like/favorite songs
- 📚 Create and manage playlists
- 🔀 Shuffle mode
- 🔁 Repeat modes (off/all/one)
- ⌨️ Keyboard shortcuts
- 📱 Responsive design
- 💾 LocalStorage persistence

## 🎯 Project Structure

```
src/
├── components/
│   ├── Playerbar.jsx      # Enhanced player with controls
│   ├── QueuePanel.jsx     # Queue management
│   ├── Sidebar.jsx        # Navigation sidebar
│   └── SongCard.jsx       # Song display card
├── context/
│   ├── PlayerContext.jsx  # Global player state
│   └── ToastContext.jsx   # Toast notifications
├── pages/
│   ├── Search.jsx         # Search page
│   ├── Library.jsx        # Liked songs
│   └── Playlists.jsx      # Playlist management
├── utils/
│   ├── youtube.js         # YouTube API
│   └── storage.js         # LocalStorage utilities
└── App.jsx                # Main app component
```

## 🎨 Color Scheme

- Background: `#0f0f0f`
- Cards: `#181818`
- Accent: `#1db954` (Spotify green)
- Text: White with various gray shades

## 📝 License

MIT

## 🤝 Contributing

Feel free to submit issues and enhancement requests!
