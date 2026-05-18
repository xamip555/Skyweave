/**
 * React hooks for API integration
 * Provides easy-to-use hooks for components to interact with APIs
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import weatherService from '../services/weatherService.js';
import trailsService from '../services/trailsService.js';
import socketService from '../utils/socket.js';

/**
 * Hook for weather data
 */
export function useWeather(lat, lon, options = {}) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchWeather = useCallback(async () => {
    if (!lat || !lon) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await weatherService.getCurrentWeather(lat, lon, options.useCache);
      
      if (result.success) {
        setWeather(result.data);
        setLastUpdated(new Date());
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      setError(err.message);
      console.error('Weather hook error:', err);
    } finally {
      setLoading(false);
    }
  }, [lat, lon, options.useCache]);

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  // Auto-refresh weather data
  useEffect(() => {
    if (options.autoRefresh) {
      const interval = setInterval(fetchWeather, options.refreshInterval || 300000); // 5 minutes
      return () => clearInterval(interval);
    }
  }, [fetchWeather, options.autoRefresh, options.refreshInterval]);

  return {
    weather,
    loading,
    error,
    lastUpdated,
    refetch: fetchWeather
  };
}

/**
 * Hook for trails data
 */
export function useTrails(bounds, filters = {}) {
  const [trails, setTrails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTrails = useCallback(async () => {
    if (!bounds) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await trailsService.getTrails(bounds, filters);
      
      if (result.success) {
        setTrails(result.data);
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      setError(err.message);
      console.error('Trails hook error:', err);
    } finally {
      setLoading(false);
    }
  }, [bounds, filters]);

  useEffect(() => {
    fetchTrails();
  }, [fetchTrails]);

  return {
    trails,
    loading,
    error,
    refetch: fetchTrails
  };
}

/**
 * Hook for single trail details
 */
export function useTrailDetails(trailId) {
  const [trail, setTrail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!trailId) return;

    const fetchTrailDetails = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const result = await trailsService.getTrailDetails(trailId);
        
        if (result.success) {
          setTrail(result.data);
        } else {
          throw new Error(result.message);
        }
      } catch (err) {
        setError(err.message);
        console.error('Trail details hook error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrailDetails();
  }, [trailId]);

  return {
    trail,
    loading,
    error
  };
}

/**
 * Hook for community annotations
 */
export function useAnnotations(bounds, type = null) {
  const [annotations, setAnnotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnnotations = useCallback(async () => {
    if (!bounds) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await trailsService.getAnnotations(bounds, type);
      
      if (result.success) {
        setAnnotations(result.data);
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      setError(err.message);
      console.error('Annotations hook error:', err);
    } finally {
      setLoading(false);
    }
  }, [bounds, type]);

  const addAnnotation = useCallback(async (annotation) => {
    try {
      const result = await trailsService.addAnnotation(annotation);
      
      if (result.success) {
        setAnnotations(prev => [...prev, result.data]);
        return result;
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      console.error('Add annotation error:', err);
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchAnnotations();
  }, [fetchAnnotations]);

  return {
    annotations,
    loading,
    error,
    addAnnotation,
    refetch: fetchAnnotations
  };
}

/**
 * Hook for hazard reports
 */
export function useHazards(bounds, severity = null) {
  const [hazards, setHazards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHazards = useCallback(async () => {
    if (!bounds) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await trailsService.getHazards(bounds, severity);
      
      if (result.success) {
        setHazards(result.data);
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      setError(err.message);
      console.error('Hazards hook error:', err);
    } finally {
      setLoading(false);
    }
  }, [bounds, severity]);

  const reportHazard = useCallback(async (hazard) => {
    try {
      const result = await trailsService.reportHazard(hazard);
      
      if (result.success) {
        setHazards(prev => [...prev, result.data]);
        return result;
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      console.error('Report hazard error:', err);
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchHazards();
  }, [fetchHazards]);

  return {
    hazards,
    loading,
    error,
    reportHazard,
    refetch: fetchHazards
  };
}

/**
 * Hook for geolocation
 */
export function useGeolocation(options = {}) {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const watchId = useRef(null);

  const defaultOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 60000,
    watch: false
  };

  const finalOptions = { ...defaultOptions, ...options };

  useEffect(() => {
    if (!navigator.geolocation) {
      setError(new Error('Geolocation is not supported'));
      setLoading(false);
      return;
    }

    const success = (position) => {
      const newLocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
        altitude: position.coords.altitude,
        heading: position.coords.heading,
        speed: position.coords.speed,
        timestamp: position.timestamp
      };
      
      setLocation(newLocation);
      setError(null);
      setLoading(false);
    };

    const error = (error) => {
      setError(error);
      setLoading(false);
    };

    if (finalOptions.watch) {
      watchId.current = navigator.geolocation.watchPosition(success, error, finalOptions);
    } else {
      navigator.geolocation.getCurrentPosition(success, error, finalOptions);
    }

    return () => {
      if (watchId.current) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, [finalOptions.enableHighAccuracy, finalOptions.timeout, finalOptions.maximumAge, finalOptions.watch]);

  return {
    location,
    error,
    loading
  };
}

/**
 * Hook for WebSocket connection and real-time updates
 */
export function useSocket(events = {}) {
  const [connected, setConnected] = useState(false);
  const [connectionId, setConnectionId] = useState(null);

  useEffect(() => {
    // Connection status listener
    const unsubscribeConnection = socketService.on('connection_status', (data) => {
      setConnected(data.connected);
      if (data.connected) {
        setConnectionId(data.id);
      } else {
        setConnectionId(null);
      }
    });

    // Set up custom event listeners
    const unsubscribers = Object.entries(events).map(([event, handler]) => {
      return socketService.on(event, handler);
    });

    // Check initial connection status
    setConnected(socketService.isConnected());
    setConnectionId(socketService.getConnectionId());

    return () => {
      unsubscribeConnection();
      unsubscribers.forEach(unsub => unsub());
    };
  }, []);

  const emit = useCallback((event, data) => {
    socketService.send(event, data);
  }, []);

  return {
    connected,
    connectionId,
    emit,
    // Convenience methods
    joinTrailRoom: socketService.joinTrailRoom.bind(socketService),
    leaveTrailRoom: socketService.leaveTrailRoom.bind(socketService),
    updateLocation: socketService.updateUserLocation.bind(socketService),
    reportHazard: socketService.reportHazard.bind(socketService),
    addAnnotation: socketService.addCommunityAnnotation.bind(socketService)
  };
}

/**
 * Hook for trail search
 */
export function useTrailSearch() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const search = useCallback(async (query, options = {}) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await trailsService.searchTrails(query, options);
      
      if (result.success) {
        setResults(result.data);
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      setError(err.message);
      console.error('Trail search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  return {
    results,
    loading,
    error,
    search,
    clearResults
  };
}

/**
 * Hook for offline storage and sync
 */
export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingSync, setPendingSync] = useState([]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const addToSyncQueue = useCallback((action) => {
    setPendingSync(prev => [...prev, { ...action, timestamp: Date.now() }]);
  }, []);

  const syncPendingActions = useCallback(async () => {
    if (!isOnline || pendingSync.length === 0) return;

    // Implement sync logic here
    console.log('Syncing pending actions:', pendingSync);
    
    // Clear synced actions
    setPendingSync([]);
  }, [isOnline, pendingSync]);

  useEffect(() => {
    if (isOnline) {
      syncPendingActions();
    }
  }, [isOnline, syncPendingActions]);

  return {
    isOnline,
    pendingSync: pendingSync.length,
    addToSyncQueue,
    syncPendingActions
  };
}