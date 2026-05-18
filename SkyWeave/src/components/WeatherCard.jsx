import React, { useState, useEffect } from 'react';
import { 
  Cloud, Sun, CloudRain, CloudSnow, Wind, 
  Thermometer, Droplets, Eye, Gauge, AlertTriangle,
  MapPin, RefreshCw
} from 'lucide-react';
import weatherService from '../services/weatherService.js';

function WeatherCard({ location = 'Kathmandu, Nepal', showDetails = true }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Sample weather data (in real app, this would come from OpenWeatherMap API)
  const sampleWeatherData = {
    location: 'Kathmandu, Nepal',
    coordinates: { lat: 27.7172, lon: 85.3240 },
    current: {
      temperature: 18,
      feelsLike: 16,
      humidity: 78,
      windSpeed: 8,
      windDirection: 'NE',
      visibility: 6,
      pressure: 1013,
      uvIndex: 3,
      condition: 'partly-cloudy',
      description: 'Partly Cloudy with Haze',
      icon: 'partly-cloudy'
    },
    alerts: [
      {
        id: 1,
        type: 'fog',
        severity: 'medium',
        title: 'Dense Fog Advisory',
        description: 'Visibility reduced to 200m in mountain areas. Exercise caution on trails.',
        validUntil: '2024-10-07T12:00:00Z'
      }
    ],
    forecast: [
      { time: '09:00', temp: 16, condition: 'cloudy', precipitation: 10 },
      { time: '12:00', temp: 21, condition: 'partly-cloudy', precipitation: 5 },
      { time: '15:00', temp: 24, condition: 'sunny', precipitation: 0 },
      { time: '18:00', temp: 19, condition: 'cloudy', precipitation: 20 },
      { time: '21:00', temp: 15, condition: 'rainy', precipitation: 80 }
    ],
    trailConditions: {
      visibility: 'poor',
      trailSafety: 'caution',
      recommendedGear: ['rain-jacket', 'headlamp', 'warm-clothes']
    }
  };

  useEffect(() => {
    fetchWeatherData();
    const interval = setInterval(fetchWeatherData, 300000); // Update every 5 minutes
    return () => clearInterval(interval);
  }, [location]);

  const fetchWeatherData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Extract coordinates from location string if needed
      let lat, lon;
      
      if (location.includes(',')) {
        // If location is "lat,lon" format
        const coords = location.split(',').map(c => parseFloat(c.trim()));
        lat = coords[0];
        lon = coords[1];
      } else {
        // Use default Nepal coordinates for city names
        lat = 27.7172;
        lon = 85.3240;
      }
      
      const result = await weatherService.getCurrentWeather(lat, lon);
      
      if (result.success) {
        setWeather(result.data);
        setLastUpdated(new Date());
        setError(null);
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      setError('Failed to fetch weather data');
      console.error('Weather fetch error:', err);
      
      // Fallback to sample data
      setWeather(sampleWeatherData);
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition) => {
    const iconMap = {
      'sunny': Sun,
      'partly-cloudy': Cloud,
      'cloudy': Cloud,
      'rainy': CloudRain,
      'snowy': CloudSnow,
      'windy': Wind
    };
    
    return iconMap[condition] || Cloud;
  };

  const getConditionColor = (condition) => {
    const colorMap = {
      'sunny': '#f59e0b',
      'partly-cloudy': '#6b7280',
      'cloudy': '#4b5563',
      'rainy': '#3b82f6',
      'snowy': '#e5e7eb',
      'windy': '#059669'
    };
    
    return colorMap[condition] || '#6b7280';
  };

  const getSafetyColor = (safety) => {
    const colorMap = {
      'safe': '#059669',
      'caution': '#d97706',
      'dangerous': '#dc2626'
    };
    
    return colorMap[safety] || '#6b7280';
  };

  if (loading) {
    return (
      <div className="weather-card loading">
        <div className="loading-spinner">
          <RefreshCw className="spinning" size={24} />
        </div>
        <p>Loading weather data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="weather-card error">
        <AlertTriangle size={24} />
        <p>{error}</p>
        <button className="btn btn-sm btn-primary" onClick={fetchWeatherData}>
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  if (!weather) return null;

  const WeatherIcon = getWeatherIcon(weather.current.condition);
  const conditionColor = getConditionColor(weather.current.condition);

  return (
    <div className="weather-card">
      {/* Header */}
      <div className="weather-header">
        <div className="location-info">
          <MapPin size={16} />
          <span>{weather.location}</span>
        </div>
        <button 
          className="refresh-btn"
          onClick={fetchWeatherData}
          title="Refresh weather data"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Current Weather */}
      <div className="current-weather">
        <div className="weather-main">
          <div className="weather-icon" style={{ color: conditionColor }}>
            <WeatherIcon size={48} />
          </div>
          <div className="weather-temp">
            <span className="temperature">{weather.current.temperature}°C</span>
            <span className="feels-like">Feels like {weather.current.feelsLike}°C</span>
            <span className="description">{weather.current.description}</span>
          </div>
        </div>

        {showDetails && (
          <div className="weather-details">
            <div className="detail-item">
              <Droplets size={16} />
              <span>Humidity</span>
              <span>{weather.current.humidity}%</span>
            </div>
            <div className="detail-item">
              <Wind size={16} />
              <span>Wind</span>
              <span>{weather.current.windSpeed} km/h {weather.current.windDirection}</span>
            </div>
            <div className="detail-item">
              <Eye size={16} />
              <span>Visibility</span>
              <span>{weather.current.visibility} km</span>
            </div>
            <div className="detail-item">
              <Gauge size={16} />
              <span>Pressure</span>
              <span>{weather.current.pressure} hPa</span>
            </div>
          </div>
        )}
      </div>

      {/* Weather Alerts */}
      {weather.alerts && weather.alerts.length > 0 && (
        <div className="weather-alerts">
          {weather.alerts.map(alert => (
            <div key={alert.id} className={`alert alert-${alert.severity}`}>
              <AlertTriangle size={16} />
              <div className="alert-content">
                <strong>{alert.title}</strong>
                <p>{alert.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Trail Conditions */}
      {weather.trailConditions && (
        <div className="trail-conditions">
          <h4>Trail Conditions</h4>
          <div className="conditions-grid">
            <div className="condition-item">
              <span className="condition-label">Visibility</span>
              <span className={`condition-value ${weather.trailConditions.visibility}`}>
                {weather.trailConditions.visibility}
              </span>
            </div>
            <div className="condition-item">
              <span className="condition-label">Safety Level</span>
              <span 
                className="condition-value safety-badge"
                style={{ backgroundColor: getSafetyColor(weather.trailConditions.trailSafety) }}
              >
                {weather.trailConditions.trailSafety}
              </span>
            </div>
          </div>
          
          {weather.trailConditions.recommendedGear && (
            <div className="recommended-gear">
              <span className="gear-label">Recommended Gear:</span>
              <div className="gear-tags">
                {weather.trailConditions.recommendedGear.map(gear => (
                  <span key={gear} className="gear-tag">
                    {gear.replace('-', ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hourly Forecast */}
      {weather.forecast && showDetails && (
        <div className="hourly-forecast">
          <h4>Today's Forecast</h4>
          <div className="forecast-timeline">
            {weather.forecast.map((hour, index) => {
              const HourIcon = getWeatherIcon(hour.condition);
              return (
                <div key={index} className="forecast-hour">
                  <span className="forecast-time">{hour.time}</span>
                  <HourIcon 
                    size={20} 
                    style={{ color: getConditionColor(hour.condition) }}
                  />
                  <span className="forecast-temp">{hour.temp}°C</span>
                  <span className="forecast-precipitation">{hour.precipitation}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Last Updated */}
      {lastUpdated && (
        <div className="last-updated">
          <small>
            Last updated: {lastUpdated.toLocaleTimeString()}
          </small>
        </div>
      )}

      <style jsx>{`
        .weather-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
          overflow: hidden;
          max-width: 600px;
          margin: 0 auto;
        }

        .weather-card.loading,
        .weather-card.error {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          text-align: center;
          min-height: 200px;
        }

        .loading-spinner {
          margin-bottom: 1rem;
        }

        .weather-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem;
          background: #f9fafb;
          border-bottom: 1px solid #e5e7eb;
        }

        .location-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #1e293b;
          font-weight: 500;
        }

        .refresh-btn {
          background: none;
          border: none;
          color: #64748b;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 6px;
          transition: all 0.2s ease;
        }

        .refresh-btn:hover {
          background: #e5e7eb;
          color: #2563eb;
        }

        .current-weather {
          padding: 1.5rem;
        }

        .weather-main {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .weather-icon {
          flex-shrink: 0;
        }

        .weather-temp {
          flex: 1;
        }

        .temperature {
          display: block;
          font-size: 2.5rem;
          font-weight: 700;
          color: #1e293b;
          line-height: 1;
        }

        .feels-like {
          display: block;
          font-size: 0.875rem;
          color: #64748b;
          margin-bottom: 0.25rem;
        }

        .description {
          display: block;
          font-size: 1rem;
          color: #64748b;
          font-weight: 500;
        }

        .weather-details {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
        }

        .detail-item svg {
          color: #2563eb;
        }

        .detail-item span:nth-child(2) {
          color: #64748b;
          flex: 1;
        }

        .detail-item span:last-child {
          color: #1e293b;
          font-weight: 500;
        }

        .weather-alerts {
          padding: 0 1.5rem 1.5rem;
        }

        .alert {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 0.5rem;
        }

        .alert-medium {
          background: #fef3c7;
          border: 1px solid #d97706;
          color: #92400e;
        }

        .alert-high {
          background: #fee2e2;
          border: 1px solid #dc2626;
          color: #991b1b;
        }

        .alert-content {
          flex: 1;
        }

        .alert-content strong {
          display: block;
          margin-bottom: 0.25rem;
        }

        .alert-content p {
          margin: 0;
          font-size: 0.875rem;
          opacity: 0.9;
        }

        .trail-conditions {
          padding: 1.25rem;
          background: #f9fafb;
          border-top: 1px solid #e5e7eb;
        }

        .trail-conditions h4 {
          margin: 0 0 1rem 0;
          font-size: 1rem;
          color: #1e293b;
        }

        .conditions-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .condition-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .condition-label {
          font-size: 0.875rem;
          color: #64748b;
        }

        .condition-value {
          font-size: 0.875rem;
          font-weight: 500;
          text-transform: capitalize;
        }

        .condition-value.poor {
          color: #dc2626;
        }

        .condition-value.good {
          color: #059669;
        }

        .safety-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 6px;
          color: white;
          font-size: 0.75rem;
          text-transform: uppercase;
          font-weight: 600;
        }

        .recommended-gear {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem;
        }

        .gear-label {
          font-size: 0.875rem;
          color: #64748b;
          font-weight: 500;
        }

        .gear-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .gear-tag {
          padding: 0.25rem 0.75rem;
          background: #2563eb;
          color: white;
          border-radius: 6px;
          font-size: 0.75rem;
          text-transform: capitalize;
        }

        .hourly-forecast {
          padding: 1.25rem;
          border-top: 1px solid #e5e7eb;
        }

        .hourly-forecast h4 {
          margin: 0 0 1rem 0;
          font-size: 1rem;
          color: #1e293b;
        }

        .forecast-timeline {
          display: flex;
          gap: 1rem;
          overflow-x: auto;
          padding-bottom: 0.5rem;
        }

        .forecast-hour {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          min-width: 70px;
          text-align: center;
        }

        .forecast-time {
          font-size: 0.875rem;
          color: #64748b;
          font-weight: 500;
        }

        .forecast-temp {
          font-size: 1rem;
          color: #1e293b;
          font-weight: 600;
        }

        .forecast-precipitation {
          font-size: 0.75rem;
          color: #3b82f6;
        }

        .last-updated {
          padding: 0.75rem 1.25rem;
          background: #f3f4f6;
          border-top: 1px solid #e5e7eb;
          text-align: center;
        }

        .last-updated small {
          color: #64748b;
          font-size: 0.75rem;
        }

        @media (max-width: 480px) {
          .weather-details {
            grid-template-columns: 1fr;
          }

          .conditions-grid {
            grid-template-columns: 1fr;
          }

          .weather-main {
            flex-direction: column;
            text-align: center;
            gap: var(--spacing-md);
          }

          .temperature {
            font-size: 2rem;
          }
        }
      `}</style>
    </div>
  );
}

export default WeatherCard;