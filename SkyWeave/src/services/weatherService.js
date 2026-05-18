/**
 * Weather API Service
 * Integrates with OpenWeatherMap API for real-time weather data
 */

import { weatherApi, handleApiError, handleApiSuccess, buildQueryParams } from './api.js';
import config from '../config/index.js';

class WeatherService {
  constructor() {
    this.apiKey = config.weather.apiKey;
    this.defaultLocation = config.geo.defaultLocation;
    this.cache = new Map();
    this.cacheTimeout = config.weather.cacheDuration;
  }

  /**
   * Get current weather for a location
   */
  async getCurrentWeather(lat, lon, useCache = true) {
    const cacheKey = `current_${lat}_${lon}`;
    
    // Check cache first
    if (useCache && this.isValidCache(cacheKey)) {
      console.log('Using cached weather data');
      return this.cache.get(cacheKey).data;
    }

    try {
      const params = {
        lat: lat || this.defaultLocation.lat,
        lon: lon || this.defaultLocation.lon,
        appid: this.apiKey,
        units: 'metric',
        lang: 'en'
      };

      if (!this.apiKey) {
        // Return mock data if no API key
        return this.getMockWeatherData(lat, lon);
      }

      const queryString = buildQueryParams(params);
      const response = await weatherApi.get(`/weather?${queryString}`);
      
      const weatherData = this.transformCurrentWeather(response.data);
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: handleApiSuccess(response, 'getCurrentWeather'),
        timestamp: Date.now()
      });

      return handleApiSuccess({ data: weatherData }, 'getCurrentWeather');
      
    } catch (error) {
      console.error('Weather API Error:', error);
      
      // Fallback to mock data on error
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.warn('Weather API key invalid, using mock data');
        return this.getMockWeatherData(lat, lon);
      }
      
      return handleApiError(error, 'getCurrentWeather');
    }
  }

  /**
   * Get weather forecast for a location
   */
  async getForecast(lat, lon, days = 5) {
    const cacheKey = `forecast_${lat}_${lon}_${days}`;
    
    if (this.isValidCache(cacheKey)) {
      return this.cache.get(cacheKey).data;
    }

    try {
      const params = {
        lat: lat || this.defaultLocation.lat,
        lon: lon || this.defaultLocation.lon,
        appid: this.apiKey,
        units: 'metric',
        cnt: days * 8, // 8 forecasts per day (3-hour intervals)
        lang: 'en'
      };

      if (!this.apiKey) {
        return this.getMockForecastData(lat, lon);
      }

      const queryString = buildQueryParams(params);
      const response = await weatherApi.get(`/forecast?${queryString}`);
      
      const forecastData = this.transformForecast(response.data);
      
      this.cache.set(cacheKey, {
        data: handleApiSuccess({ data: forecastData }, 'getForecast'),
        timestamp: Date.now()
      });

      return handleApiSuccess({ data: forecastData }, 'getForecast');
      
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        return this.getMockForecastData(lat, lon);
      }
      return handleApiError(error, 'getForecast');
    }
  }

  /**
   * Get weather alerts for a location
   */
  async getWeatherAlerts(lat, lon) {
    try {
      const params = {
        lat: lat || this.defaultLocation.lat,
        lon: lon || this.defaultLocation.lon,
        appid: this.apiKey
      };

      if (!this.apiKey) {
        return this.getMockAlertsData();
      }

      const queryString = buildQueryParams(params);
      const response = await weatherApi.get(`/onecall?${queryString}&exclude=minutely,daily`);
      
      const alerts = response.data.alerts || [];
      const transformedAlerts = alerts.map(this.transformAlert);
      
      return handleApiSuccess({ data: transformedAlerts }, 'getWeatherAlerts');
      
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        return this.getMockAlertsData();
      }
      return handleApiError(error, 'getWeatherAlerts');
    }
  }

  /**
   * Transform OpenWeatherMap current weather data
   */
  transformCurrentWeather(data) {
    const condition = this.mapWeatherCondition(data.weather[0].id);
    
    return {
      location: `${data.name}, ${data.sys.country}`,
      coordinates: { lat: data.coord.lat, lon: data.coord.lon },
      current: {
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
        windDirection: this.degreeToDirection(data.wind.deg),
        visibility: data.visibility ? Math.round(data.visibility / 1000) : 10,
        pressure: data.main.pressure,
        uvIndex: 3, // UV index not available in basic plan
        condition: condition,
        description: data.weather[0].description,
        icon: condition
      },
      trailConditions: this.assessTrailConditions(data),
      lastUpdated: new Date(data.dt * 1000).toISOString()
    };
  }

  /**
   * Transform forecast data
   */
  transformForecast(data) {
    return data.list.slice(0, 5).map(item => ({
      time: new Date(item.dt * 1000).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      temp: Math.round(item.main.temp),
      condition: this.mapWeatherCondition(item.weather[0].id),
      precipitation: Math.round((item.pop || 0) * 100)
    }));
  }

  /**
   * Transform weather alert
   */
  transformAlert(alert) {
    return {
      id: alert.event.replace(/\s+/g, '_').toLowerCase(),
      type: this.categorizeAlert(alert.event),
      severity: alert.severity || 'medium',
      title: alert.event,
      description: alert.description,
      validUntil: new Date(alert.end * 1000).toISOString()
    };
  }

  /**
   * Map OpenWeatherMap condition codes to our system
   */
  mapWeatherCondition(code) {
    if (code >= 200 && code < 300) return 'rainy'; // Thunderstorm
    if (code >= 300 && code < 400) return 'rainy'; // Drizzle
    if (code >= 500 && code < 600) return 'rainy'; // Rain
    if (code >= 600 && code < 700) return 'snowy'; // Snow
    if (code >= 700 && code < 800) return 'cloudy'; // Atmosphere
    if (code === 800) return 'sunny'; // Clear
    if (code > 800) return 'partly-cloudy'; // Clouds
    return 'cloudy';
  }

  /**
   * Convert wind degree to direction
   */
  degreeToDirection(degree) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 
                       'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return directions[Math.round(degree / 22.5) % 16];
  }

  /**
   * Assess trail conditions based on weather
   */
  assessTrailConditions(data) {
    const temp = data.main.temp;
    const humidity = data.main.humidity;
    const windSpeed = data.wind.speed * 3.6;
    const visibility = data.visibility / 1000;
    const condition = data.weather[0].main.toLowerCase();

    let safety = 'safe';
    let visibilityLevel = 'good';
    let recommendedGear = [];

    // Assess visibility
    if (visibility < 1) {
      visibilityLevel = 'poor';
      safety = 'dangerous';
      recommendedGear.push('headlamp');
    } else if (visibility < 5) {
      visibilityLevel = 'fair';
      safety = 'caution';
    }

    // Temperature-based recommendations
    if (temp < 0) {
      safety = 'caution';
      recommendedGear.push('warm-clothes', 'insulation');
    } else if (temp < 10) {
      recommendedGear.push('warm-clothes');
    }

    // Weather condition-based recommendations
    if (condition.includes('rain') || condition.includes('drizzle')) {
      safety = safety === 'safe' ? 'caution' : safety;
      recommendedGear.push('rain-jacket', 'waterproof-gear');
    }

    if (condition.includes('snow')) {
      safety = 'caution';
      recommendedGear.push('warm-clothes', 'insulation', 'traction-devices');
    }

    if (windSpeed > 30) {
      safety = 'caution';
      recommendedGear.push('wind-protection');
    }

    return {
      visibility: visibilityLevel,
      trailSafety: safety,
      recommendedGear: [...new Set(recommendedGear)] // Remove duplicates
    };
  }

  /**
   * Categorize weather alerts
   */
  categorizeAlert(event) {
    const eventLower = event.toLowerCase();
    if (eventLower.includes('fog')) return 'fog';
    if (eventLower.includes('wind')) return 'wind';
    if (eventLower.includes('rain') || eventLower.includes('flood')) return 'rain';
    if (eventLower.includes('snow') || eventLower.includes('ice')) return 'snow';
    if (eventLower.includes('heat')) return 'heat';
    if (eventLower.includes('cold')) return 'cold';
    return 'weather';
  }

  /**
   * Check if cached data is still valid
   */
  isValidCache(key) {
    const cached = this.cache.get(key);
    if (!cached) return false;
    
    return (Date.now() - cached.timestamp) < this.cacheTimeout;
  }

  /**
   * Clear expired cache entries
   */
  clearExpiredCache() {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.cacheTimeout) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Get mock weather data (for development/demo)
   */
  getMockWeatherData(lat, lon) {
    const locations = {
      'kathmandu': { name: 'Kathmandu', temp: 18, humidity: 78 },
      'everest': { name: 'Everest Base Camp', temp: -5, humidity: 65 },
      'annapurna': { name: 'Annapurna Circuit', temp: 12, humidity: 70 },
      'default': { name: 'Nepal', temp: 15, humidity: 75 }
    };

    const locationKey = this.getLocationKey(lat, lon);
    const location = locations[locationKey] || locations.default;

    return handleApiSuccess({
      data: {
        location: `${location.name}, Nepal`,
        coordinates: { lat: lat || 27.7172, lon: lon || 85.3240 },
        current: {
          temperature: location.temp,
          feelsLike: location.temp - 2,
          humidity: location.humidity,
          windSpeed: Math.floor(Math.random() * 15) + 5,
          windDirection: 'NE',
          visibility: Math.floor(Math.random() * 8) + 3,
          pressure: 1013,
          uvIndex: 3,
          condition: 'partly-cloudy',
          description: 'Partly Cloudy with Haze',
          icon: 'partly-cloudy'
        },
        forecast: [
          { time: '09:00', temp: location.temp - 2, condition: 'cloudy', precipitation: 10 },
          { time: '12:00', temp: location.temp + 3, condition: 'partly-cloudy', precipitation: 5 },
          { time: '15:00', temp: location.temp + 6, condition: 'sunny', precipitation: 0 },
          { time: '18:00', temp: location.temp + 1, condition: 'cloudy', precipitation: 20 },
          { time: '21:00', temp: location.temp - 3, condition: 'rainy', precipitation: 80 }
        ],
        alerts: [
          {
            id: 1,
            type: 'fog',
            severity: 'medium',
            title: 'Dense Fog Advisory',
            description: 'Visibility reduced to 200m in mountain areas. Exercise caution on trails.',
            validUntil: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString()
          }
        ],
        trailConditions: {
          visibility: lat && lat > 28 ? 'poor' : 'fair',
          trailSafety: 'caution',
          recommendedGear: ['rain-jacket', 'headlamp', 'warm-clothes']
        },
        lastUpdated: new Date().toISOString()
      }
    }, 'getMockWeatherData');
  }

  getMockForecastData(lat, lon) {
    return handleApiSuccess({
      data: [
        { time: '09:00', temp: 16, condition: 'cloudy', precipitation: 10 },
        { time: '12:00', temp: 21, condition: 'partly-cloudy', precipitation: 5 },
        { time: '15:00', temp: 24, condition: 'sunny', precipitation: 0 },
        { time: '18:00', temp: 19, condition: 'cloudy', precipitation: 20 },
        { time: '21:00', temp: 15, condition: 'rainy', precipitation: 80 }
      ]
    }, 'getMockForecastData');
  }

  getMockAlertsData() {
    return handleApiSuccess({
      data: [
        {
          id: 1,
          type: 'fog',
          severity: 'medium',
          title: 'Dense Fog Advisory',
          description: 'Visibility reduced to 200m in mountain areas.',
          validUntil: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString()
        }
      ]
    }, 'getMockAlertsData');
  }

  getLocationKey(lat, lon) {
    if (!lat || !lon) return 'default';
    
    // Rough location detection for Nepal regions
    if (lat > 27.9 && lat < 28.1 && lon > 86.6 && lon < 86.9) return 'everest';
    if (lat > 28.0 && lat < 28.8 && lon > 83.7 && lon < 84.2) return 'annapurna';
    if (lat > 27.6 && lat < 27.8 && lon > 85.2 && lon < 85.4) return 'kathmandu';
    
    return 'default';
  }
}

// Create singleton instance
const weatherService = new WeatherService();

// Auto-cleanup expired cache every 10 minutes
setInterval(() => {
  weatherService.clearExpiredCache();
}, 10 * 60 * 1000);

export default weatherService;