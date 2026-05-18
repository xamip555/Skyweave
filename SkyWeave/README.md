# 🏔️ SkyWeave - Nepal Trail Mapping Platform

**SkyWeave** is a cutting-edge React application designed for Nepal's trekking and mountaineering community. It provides interactive trail mapping, real-time weather data, augmented reality navigation, and community-driven features for safer and more informed mountain adventures.

## ✨ Features

### 🗺️ Interactive Mapping
- **Leaflet + OpenStreetMap** integration with Nepal-focused terrain visualization
- Real-time trail rendering with elevation profiles
- Interactive waypoints and points of interest
- Free and open-source mapping (no API keys required!)

### 🌤️ Weather Intelligence  
- **OpenWeatherMap API** integration for current conditions
- Weather forecasts and alerts for trail safety
- Trail condition assessments based on weather data
- Historical weather patterns for trip planning

### 🥽 Augmented Reality Navigation
- **WebXR-powered** AR trail overlays
- Real-time GPS positioning with camera view
- Trail markers and hazard indicators in AR space
- Compass and elevation data overlay

### 👥 Community Features
- Real-time hazard reporting and community alerts
- Trail annotations and photo sharing
- Social trail ratings and reviews  
- Live user location sharing for group treks

### 🚀 Advanced Technology
- **TensorFlow.js** for client-side trail detection
- **Socket.IO** for real-time collaboration
- Progressive Web App (PWA) capabilities
- Offline functionality with smart caching

## 🛠️ Tech Stack

### Frontend Framework
- **React 18** - Modern hooks-based architecture
- **Vite** - Lightning-fast development server
- **React Router** - Client-side routing

### Mapping & Visualization  
- **Leaflet** - Interactive mapping library
- **React-Leaflet** - React components for Leaflet
- **OpenStreetMap** - Free and open mapping data
- **TensorFlow.js** - AI-powered trail detection
- **WebXR** - Augmented reality features

### Communication & Data
- **Socket.IO Client** - Real-time communication
- **Axios** - HTTP client with interceptors
- **OpenWeatherMap API** - Weather data

### Development Tools
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **Modern CSS** - Grid, Flexbox, CSS Variables

## 🚀 Quick Start

### Prerequisites
- **Node.js** 16+ and npm
- **OpenWeatherMap API key** (optional) for weather data

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/skyweave-frontend.git
   cd skyweave-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration (Optional)**
   ```bash
   # Copy example environment file
   cp .env.example .env
   
   # Edit .env with your API keys (optional)
   # VITE_WEATHER_API_KEY=your_openweather_api_key_here
   
   # No Mapbox token needed - OpenStreetMap is free!
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open browser**
   Navigate to `http://localhost:5174`

## ⚙️ Configuration

### API Keys (All Optional!)

#### OpenWeatherMap API Key (Optional)
Sign up at [openweathermap.org](https://openweathermap.org/api)
```env
VITE_WEATHER_API_KEY=your_openweather_api_key_here
```

#### Backend API (Optional)
```env
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=ws://localhost:3001
```

**Note:** Maps work out of the box with OpenStreetMap - no API keys needed!

### Environment Variables

Create a `.env` file in the project root with:

```env
# OpenStreetMap Configuration (no API key needed!)
# Maps work automatically with OSM tiles

# Weather API (optional)
VITE_WEATHER_API_KEY=your_openweather_key
VITE_WEATHER_API_URL=https://api.openweathermap.org/data/2.5

# Backend API (optional - has fallback data)
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=ws://localhost:3001

# Geographic Defaults (Nepal)
VITE_DEFAULT_LAT=28.2380
VITE_DEFAULT_LNG=83.9956

# Feature Flags
VITE_ENABLE_AR=true
VITE_ENABLE_COMMUNITY_FEATURES=true
```

## 🎮 Demo Mode & Hackathon Setup

### Running Without Backend

SkyWeave can run in demo mode with mock data when the backend is unavailable:

1. **Start the dev server**
   ```bash
   npm run dev
   ```

2. **Mock Data Automatically Loads**
   - Sample trails (Everest Base Camp, Annapurna Circuit, Langtang Valley)
   - Community annotations (monasteries, water sources, viewpoints)
   - Simulated hazard reports (landslides, floods)
   - Mock weather data for Nepal regions

### Simulating Drone Imagery Feed

For hackathon demos, you can simulate computer vision outputs:

1. **Open Browser Console** (F12)
2. **Emit Drone Data Event**
   ```javascript
   // Simulate a new trail detected by CV model
   window.socketService?.emit('drone_data', {
     type: 'trail_detection',
     coordinates: [[85.3240, 28.2100], [85.3260, 28.2120]],
     confidence: 0.92,
     timestamp: Date.now()
   });
   ```

3. **Simulate Hazard Detection**
   ```javascript
   window.socketService?.emit('hazard_alert', {
     type: 'landslide',
     severity: 'high',
     coordinates: [85.3250, 28.2110],
     description: 'New landslide detected by drone imagery',
     timestamp: Date.now()
   });
   ```

### Real-Time Collaboration Demo

To demo live collaboration features:

1. **Open Multiple Browser Windows**
   - Open 2-3 tabs pointing to `http://localhost:5174/map`

2. **Add Annotation in One Window**
   - Click "Add Point" button
   - Choose "Water Source" or "Viewpoint"
   - Click "Pick Location from Map"
   - Click anywhere on the map
   - Fill in title and description
   - Click "Save"

3. **Observe Live Update**
   - The annotation appears immediately in all other browser windows
   - Socket.IO broadcasts the new marker to all connected clients

### Testing AR Navigation

1. **Allow Camera Access**
   - Navigate to `/ar` route
   - Browser will request camera permission

2. **Select a Trail**
   - Choose from available trails (Everest, Annapurna, etc.)

3. **Start AR Mode**
   - Click "Start AR Navigation"
   - Point camera at open area
   - AR overlays show trail direction, waypoints, and hazards

**Note:** WebXR/AR features work best on mobile devices with gyroscope support.

#### Mapbox Token
1. Sign up at [Mapbox](https://www.mapbox.com/)
2. Create a new access token
3. Add to `.env` as `VITE_MAPBOX_TOKEN`

#### OpenWeatherMap API Key  
1. Sign up at [OpenWeatherMap](https://openweathermap.org/api)
2. Get your free API key
3. Add to `.env` as `VITE_WEATHER_API_KEY`

### Environment Variables

```bash
# Required for mapping
VITE_MAPBOX_TOKEN=your_mapbox_access_token_here

# Required for weather data
VITE_WEATHER_API_KEY=your_openweather_api_key_here

# Backend API (when available)
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=ws://localhost:3001

# App Configuration
VITE_APP_NAME=SkyWeave
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_AR=true
VITE_ENABLE_OFFLINE_MAPS=true
VITE_ENABLE_COMMUNITY_FEATURES=true
```

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Footer.jsx      # Application footer
│   ├── MapView.jsx     # Mapbox integration
│   ├── Navbar.jsx      # Navigation component
│   └── WeatherCard.jsx # Weather display
├── pages/              # Route components
│   ├── ARPage.jsx      # Augmented reality view
│   ├── Home.jsx        # Landing page
│   └── MapPage.jsx     # Interactive mapping
├── services/           # API integrations
│   ├── api.js          # Centralized API service
│   ├── weatherService.js  # Weather API client
│   └── trailsService.js   # Trails data service
├── hooks/              # Custom React hooks
│   └── useApi.js       # API integration hooks
├── utils/              # Utility functions  
│   ├── geoHelpers.js   # Geographic calculations
│   └── socket.js       # WebSocket service
├── config/             # Configuration management
│   └── index.js        # Environment config
├── styles/             # CSS stylesheets
│   └── global.css      # Global styles
└── main.jsx           # Application entry point
```

## 🔧 Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run dev:host     # Start with network access

# Building
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors

# Testing (when configured) 
npm run test         # Run test suite
npm run test:watch   # Run tests in watch mode
```

## 🌐 API Integration

### Backend Services
The application is designed to work with:

- **SkyWeave Backend API** - Trail data, user management, community features
- **OpenWeatherMap API** - Real-time weather data
- **Mapbox APIs** - Mapping tiles, geocoding, routing

### Mock Data Fallbacks
All services include mock data for development:
- Sample trail data for Nepal regions
- Mock weather responses for testing
- Simulated community annotations

### Real-time Features
- Live user location sharing
- Community hazard alerts  
- Weather condition updates
- Trail status changes

## 🔒 Security & Privacy

- API keys are client-side only (public APIs)
- User location data stays local unless explicitly shared
- No sensitive data stored in localStorage
- HTTPS required for WebXR features

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

### Deploy to Netlify
```bash
npm run build
# Drag dist/ folder to Netlify dashboard
```

### Environment Variables for Deployment
Set these in your deployment platform:
- `VITE_MAPBOX_TOKEN`
- `VITE_WEATHER_API_KEY`  
- `VITE_API_URL` (production backend)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Development Guidelines
- Follow React best practices
- Use semantic commit messages
- Add JSDoc comments for functions
- Test with mock data before backend integration
- Ensure mobile responsiveness

## 📱 Browser Support

- **Chrome/Edge** 90+ (full WebXR support)
- **Firefox** 88+ (limited AR features)
- **Safari** 14+ (no WebXR, maps only)
- **Mobile browsers** with GPS support

## 🐛 Troubleshooting

### Common Issues

**Map not loading**
- Check Mapbox token in `.env`
- Verify token has required scopes
- Check browser console for errors

**Weather data not showing**  
- Verify OpenWeatherMap API key
- Check network connectivity
- Mock data should display if API fails

**AR features not working**
- Use HTTPS (required for WebXR)
- Chrome/Edge browsers recommended  
- Allow camera permissions

**Development server issues**
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and reinstall
- Check Node.js version (16+ required)

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Nepal Department of Tourism** for trail data inspiration
- **Mapbox** for exceptional mapping services
- **OpenWeatherMap** for reliable weather APIs
- **React community** for amazing ecosystem

---

**Built with ❤️ for Nepal's trekking community**

For questions or support, please open an issue or contact the development team.