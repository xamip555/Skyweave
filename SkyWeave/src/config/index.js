/**
 * Application configuration utility
 * Manages environment variables and app settings
 */

// Environment variable helpers
const getEnvVar = (key, defaultValue = '') => {
  return import.meta.env[key] || defaultValue;
};

const getBooleanEnv = (key, defaultValue = false) => {
  const value = getEnvVar(key).toLowerCase();
  return value === 'true' || value === '1' || value === 'yes';
};

const getNumberEnv = (key, defaultValue = 0) => {
  const value = getEnvVar(key);
  return value ? parseFloat(value) : defaultValue;
};

// Main configuration object
export const config = {
  // App Information
  app: {
    name: getEnvVar('VITE_APP_NAME', 'SkyWeave'),
    version: getEnvVar('VITE_APP_VERSION', '1.0.0'),
    description: getEnvVar('VITE_APP_DESCRIPTION', 'Nepal Trail Mapping Platform'),
    isDev: getBooleanEnv('VITE_DEV_MODE', import.meta.env.MODE === 'development'),
    logLevel: getEnvVar('VITE_LOG_LEVEL', 'info')
  },

  // API Configuration
  api: {
    baseUrl: getEnvVar('VITE_API_URL', 'http://localhost:3001/api'),
    socketUrl: getEnvVar('VITE_SOCKET_URL', 'ws://localhost:3001'),
    timeout: getNumberEnv('VITE_API_TIMEOUT', 10000),
    retries: getNumberEnv('VITE_API_RETRIES', 3)
  },

  // Mapping Configuration
  map: {
    // OpenStreetMap - Free and open source!
    tileLayer: getEnvVar('VITE_MAP_TILE_URL', 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'),
    attribution: getEnvVar('VITE_MAP_ATTRIBUTION', '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'),
    maxZoom: getNumberEnv('VITE_MAP_MAX_ZOOM', 18),
    minZoom: getNumberEnv('VITE_MAP_MIN_ZOOM', 6)
  },

  // Weather API Configuration
  weather: {
    apiKey: getEnvVar('VITE_WEATHER_API_KEY', ''),
    baseUrl: getEnvVar('VITE_WEATHER_API_URL', 'https://api.openweathermap.org/data/2.5'),
    units: getEnvVar('VITE_WEATHER_UNITS', 'metric'),
    lang: getEnvVar('VITE_WEATHER_LANG', 'en'),
    cacheDuration: getNumberEnv('VITE_WEATHER_CACHE_DURATION', 300000) // 5 minutes
  },

  // TensorFlow.js Configuration
  tensorflow: {
    backend: getEnvVar('VITE_TFJS_BACKEND', 'webgl'),
    modelUrl: getEnvVar('VITE_TFJS_MODEL_URL', '/models/trail-detection-model.json'),
    enableGPU: getBooleanEnv('VITE_TFJS_ENABLE_GPU', true)
  },

  // Geographic Configuration (Nepal bounds)
  geo: {
    defaultLocation: {
      lat: getNumberEnv('VITE_DEFAULT_LAT', 28.2380),
      lng: getNumberEnv('VITE_DEFAULT_LNG', 83.9956)
    },
    bounds: {
      north: getNumberEnv('VITE_BOUNDS_NORTH', 30.447),
      south: getNumberEnv('VITE_BOUNDS_SOUTH', 26.347),
      east: getNumberEnv('VITE_BOUNDS_EAST', 88.201),
      west: getNumberEnv('VITE_BOUNDS_WEST', 80.058)
    },
    // Popular Nepal regions for quick navigation
    regions: {
      kathmandu: { lat: 27.7172, lng: 85.3240, zoom: 10 },
      pokhara: { lat: 28.2096, lng: 83.9856, zoom: 10 },
      everest: { lat: 27.9881, lng: 86.9250, zoom: 8 },
      annapurna: { lat: 28.5967, lng: 83.8203, zoom: 8 },
      chitwan: { lat: 27.5291, lng: 84.3542, zoom: 9 }
    }
  },

  // Feature Flags
  features: {
    ar: getBooleanEnv('VITE_ENABLE_AR', true),
    offlineMaps: getBooleanEnv('VITE_ENABLE_OFFLINE_MAPS', true),
    community: getBooleanEnv('VITE_ENABLE_COMMUNITY_FEATURES', true),
    analytics: getBooleanEnv('VITE_ENABLE_ANALYTICS', false),
    notifications: getBooleanEnv('VITE_ENABLE_NOTIFICATIONS', true),
    darkMode: getBooleanEnv('VITE_ENABLE_DARK_MODE', true)
  },

  // Cache Configuration
  cache: {
    trailsExpiry: getNumberEnv('VITE_CACHE_TRAILS_EXPIRY', 3600000), // 1 hour
    weatherExpiry: getNumberEnv('VITE_CACHE_WEATHER_EXPIRY', 300000), // 5 minutes
    annotationsExpiry: getNumberEnv('VITE_CACHE_ANNOTATIONS_EXPIRY', 1800000), // 30 minutes
    maxSize: getNumberEnv('VITE_CACHE_MAX_SIZE', 50) // MB
  },

  // Performance Configuration
  performance: {
    maxTrailsPerView: getNumberEnv('VITE_MAX_TRAILS_PER_VIEW', 100),
    debounceDelay: getNumberEnv('VITE_DEBOUNCE_DELAY', 300),
    throttleDelay: getNumberEnv('VITE_THROTTLE_DELAY', 100),
    lazyLoadDistance: getNumberEnv('VITE_LAZY_LOAD_DISTANCE', 1000) // meters
  },

  // UI Configuration
  ui: {
    theme: getEnvVar('VITE_UI_THEME', 'light'),
    language: getEnvVar('VITE_UI_LANGUAGE', 'en'),
    dateFormat: getEnvVar('VITE_UI_DATE_FORMAT', 'YYYY-MM-DD'),
    timeFormat: getEnvVar('VITE_UI_TIME_FORMAT', 'HH:mm'),
    mapControlsPosition: getEnvVar('VITE_MAP_CONTROLS_POSITION', 'top-right')
  }
};

// Validation functions
export const validateConfig = () => {
  const errors = [];

  // Check required API keys
  if (!config.mapbox.accessToken && config.features.ar) {
    errors.push('Mapbox access token is required for mapping features');
  }

  if (!config.weather.apiKey) {
    console.warn('Weather API key not provided, using mock data');
  }

  // Check geographic bounds
  if (config.geo.bounds.north <= config.geo.bounds.south) {
    errors.push('Invalid geographic bounds: north must be greater than south');
  }

  if (config.geo.bounds.east <= config.geo.bounds.west) {
    errors.push('Invalid geographic bounds: east must be greater than west');
  }

  // Check API URLs
  try {
    new URL(config.api.baseUrl);
  } catch {
    errors.push('Invalid API base URL format');
  }

  if (errors.length > 0) {
    console.error('Configuration validation errors:', errors);
    return false;
  }

  return true;
};

// Environment-specific configurations
export const getEnvironmentConfig = () => {
  const env = import.meta.env.MODE;
  
  switch (env) {
    case 'development':
      return {
        ...config,
        api: {
          ...config.api,
          baseUrl: 'http://localhost:3001/api'
        },
        features: {
          ...config.features,
          analytics: false
        }
      };
    
    case 'production':
      return {
        ...config,
        app: {
          ...config.app,
          isDev: false,
          logLevel: 'error'
        }
      };
    
    case 'test':
      return {
        ...config,
        api: {
          ...config.api,
          baseUrl: 'http://localhost:3002/api'
        },
        features: {
          ...config.features,
          analytics: false,
          notifications: false
        }
      };
    
    default:
      return config;
  }
};

// Export the environment-specific config as default
export default getEnvironmentConfig();

// Utility functions for common configuration needs
export const isFeatureEnabled = (feature) => {
  return config.features[feature] || false;
};

export const getApiUrl = (endpoint = '') => {
  return `${config.api.baseUrl}/${endpoint}`.replace(/\/+/g, '/').replace(/\/$/, '');
};

export const getMapboxUrl = (style = null) => {
  return style || config.mapbox.style;
};

export const isInNepalBounds = (lat, lng) => {
  const { bounds } = config.geo;
  return lat >= bounds.south && 
         lat <= bounds.north && 
         lng >= bounds.west && 
         lng <= bounds.east;
};

export const getNearestRegion = (lat, lng) => {
  const { regions } = config.geo;
  let nearest = null;
  let minDistance = Infinity;

  Object.entries(regions).forEach(([name, region]) => {
    const distance = Math.sqrt(
      Math.pow(lat - region.lat, 2) + Math.pow(lng - region.lng, 2)
    );
    
    if (distance < minDistance) {
      minDistance = distance;
      nearest = { name, ...region };
    }
  });

  return nearest;
};

// Development helpers
if (config.app.isDev) {
  window.skyweaveConfig = config;
  console.log('SkyWeave Config:', config);
}