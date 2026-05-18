/**
 * Geospatial utility functions for SkyWeave
 * Handles coordinate transformations, distance calculations, and GeoJSON operations
 */

// Constants
const EARTH_RADIUS_KM = 6371;
const NEPAL_BOUNDS = {
  north: 30.4227,
  south: 26.3478,
  east: 88.1748,
  west: 80.0558
};

/**
 * Create a GeoJSON Point feature
 */
export function createGeoJSONPoint(lon, lat, properties = {}) {
  return {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [lon, lat],
    },
    properties: {
      ...properties,
      timestamp: Date.now()
    },
  };
}

/**
 * Create a GeoJSON LineString feature for trails
 */
export function createGeoJSONLineString(coordinates, properties = {}) {
  return {
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates: coordinates,
    },
    properties: {
      ...properties,
      timestamp: Date.now()
    },
  };
}

/**
 * Create a GeoJSON Polygon feature for areas
 */
export function createGeoJSONPolygon(coordinates, properties = {}) {
  return {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [coordinates], // Polygon requires array of rings
    },
    properties: {
      ...properties,
      timestamp: Date.now()
    },
  };
}

/**
 * Calculate distance between two points using Haversine formula
 */
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  
  return EARTH_RADIUS_KM * c;
}

/**
 * Calculate bearing between two points
 */
export function calculateBearing(lat1, lon1, lat2, lon2) {
  const dLon = toRadians(lon2 - lon1);
  const lat1Rad = toRadians(lat1);
  const lat2Rad = toRadians(lat2);
  
  const y = Math.sin(dLon) * Math.cos(lat2Rad);
  const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) - 
            Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);
  
  const bearing = toDegrees(Math.atan2(y, x));
  
  return (bearing + 360) % 360; // Normalize to 0-360
}

/**
 * Convert degrees to radians
 */
export function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Convert radians to degrees
 */
export function toDegrees(radians) {
  return radians * (180 / Math.PI);
}

/**
 * Get current user location using Geolocation API
 */
export function getCurrentLocation(options = {}) {
  const defaultOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 60000
  };
  
  const finalOptions = { ...defaultOptions, ...options };
  
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude,
          heading: position.coords.heading,
          speed: position.coords.speed,
          timestamp: position.timestamp
        });
      },
      (error) => {
        let errorMessage = 'Failed to get location';
        
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
        }
        
        reject(new Error(errorMessage));
      },
      finalOptions
    );
  });
}

/**
 * Watch user location changes
 */
export function watchLocation(callback, errorCallback, options = {}) {
  const defaultOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 5000
  };
  
  const finalOptions = { ...defaultOptions, ...options };
  
  if (!navigator.geolocation) {
    errorCallback?.(new Error('Geolocation is not supported'));
    return null;
  }
  
  const watchId = navigator.geolocation.watchPosition(
    (position) => {
      callback({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
        altitude: position.coords.altitude,
        heading: position.coords.heading,
        speed: position.coords.speed,
        timestamp: position.timestamp
      });
    },
    (error) => {
      errorCallback?.(error);
    },
    finalOptions
  );
  
  return watchId;
}

/**
 * Stop watching location
 */
export function stopWatchingLocation(watchId) {
  if (watchId && navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId);
  }
}

/**
 * Check if coordinates are within Nepal bounds
 */
export function isWithinNepal(lat, lng) {
  return lat >= NEPAL_BOUNDS.south && 
         lat <= NEPAL_BOUNDS.north && 
         lng >= NEPAL_BOUNDS.west && 
         lng <= NEPAL_BOUNDS.east;
}

/**
 * Get the closest point on a line to a given point
 */
export function getClosestPointOnLine(point, lineStart, lineEnd) {
  const A = point.lng - lineStart.lng;
  const B = point.lat - lineStart.lat;
  const C = lineEnd.lng - lineStart.lng;
  const D = lineEnd.lat - lineStart.lat;

  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  
  if (lenSq === 0) {
    // Line is actually a point
    return lineStart;
  }
  
  let param = dot / lenSq;
  
  if (param < 0) {
    return lineStart;
  } else if (param > 1) {
    return lineEnd;
  } else {
    return {
      lng: lineStart.lng + param * C,
      lat: lineStart.lat + param * D
    };
  }
}

/**
 * Calculate trail progress based on current location
 */
export function calculateTrailProgress(currentLocation, trailCoordinates) {
  if (!trailCoordinates || trailCoordinates.length < 2) {
    return { progress: 0, distanceToTrail: Infinity, closestPoint: null };
  }
  
  let minDistance = Infinity;
  let closestSegmentIndex = 0;
  let closestPoint = null;
  
  // Find closest point on trail
  for (let i = 0; i < trailCoordinates.length - 1; i++) {
    const segmentStart = { lng: trailCoordinates[i][0], lat: trailCoordinates[i][1] };
    const segmentEnd = { lng: trailCoordinates[i + 1][0], lat: trailCoordinates[i + 1][1] };
    
    const pointOnSegment = getClosestPointOnLine(currentLocation, segmentStart, segmentEnd);
    const distance = calculateDistance(
      currentLocation.lat, currentLocation.lng,
      pointOnSegment.lat, pointOnSegment.lng
    );
    
    if (distance < minDistance) {
      minDistance = distance;
      closestSegmentIndex = i;
      closestPoint = pointOnSegment;
    }
  }
  
  // Calculate progress along trail
  let distanceAlongTrail = 0;
  
  for (let i = 0; i < closestSegmentIndex; i++) {
    distanceAlongTrail += calculateDistance(
      trailCoordinates[i][1], trailCoordinates[i][0],
      trailCoordinates[i + 1][1], trailCoordinates[i + 1][0]
    );
  }
  
  // Add distance from segment start to closest point
  if (closestPoint) {
    distanceAlongTrail += calculateDistance(
      trailCoordinates[closestSegmentIndex][1], trailCoordinates[closestSegmentIndex][0],
      closestPoint.lat, closestPoint.lng
    );
  }
  
  // Calculate total trail length
  let totalTrailLength = 0;
  for (let i = 0; i < trailCoordinates.length - 1; i++) {
    totalTrailLength += calculateDistance(
      trailCoordinates[i][1], trailCoordinates[i][0],
      trailCoordinates[i + 1][1], trailCoordinates[i + 1][0]
    );
  }
  
  const progress = totalTrailLength > 0 ? (distanceAlongTrail / totalTrailLength) * 100 : 0;
  
  return {
    progress: Math.min(100, Math.max(0, progress)),
    distanceToTrail: minDistance,
    closestPoint,
    distanceAlongTrail,
    totalTrailLength,
    remainingDistance: totalTrailLength - distanceAlongTrail
  };
}

/**
 * Format distance for display
 */
export function formatDistance(distanceKm) {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`;
  } else if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)}km`;
  } else {
    return `${Math.round(distanceKm)}km`;
  }
}

/**
 * Format coordinates for display
 */
export function formatCoordinates(lat, lng, precision = 4) {
  return `${lat.toFixed(precision)}, ${lng.toFixed(precision)}`;
}

/**
 * Convert DMS (Degrees, Minutes, Seconds) to decimal degrees
 */
export function dmsToDecimal(degrees, minutes, seconds, direction) {
  let decimal = degrees + minutes / 60 + seconds / 3600;
  
  if (direction === 'S' || direction === 'W') {
    decimal = -decimal;
  }
  
  return decimal;
}

/**
 * Convert decimal degrees to DMS
 */
export function decimalToDms(decimal) {
  const absolute = Math.abs(decimal);
  const degrees = Math.floor(absolute);
  const minutes = Math.floor((absolute - degrees) * 60);
  const seconds = ((absolute - degrees - minutes / 60) * 3600).toFixed(2);
  
  const direction = decimal >= 0 ? 
    (decimal === Math.abs(decimal) ? 'N' : 'E') : 
    (decimal === -Math.abs(decimal) ? 'S' : 'W');
  
  return { degrees, minutes, seconds: parseFloat(seconds), direction };
}

/**
 * Create bounds object from center point and radius
 */
export function createBounds(centerLat, centerLng, radiusKm) {
  // Approximate degrees per km (varies by latitude)
  const kmPerDegreeLat = 111.32;
  const kmPerDegreeLng = 111.32 * Math.cos(toRadians(centerLat));
  
  const deltaLat = radiusKm / kmPerDegreeLat;
  const deltaLng = radiusKm / kmPerDegreeLng;
  
  return {
    north: centerLat + deltaLat,
    south: centerLat - deltaLat,
    east: centerLng + deltaLng,
    west: centerLng - deltaLng
  };
}

/**
 * Check if point is within bounds
 */
export function isPointInBounds(lat, lng, bounds) {
  return lat >= bounds.south && 
         lat <= bounds.north && 
         lng >= bounds.west && 
         lng <= bounds.east;
}

/**
 * Generate a unique trail ID based on coordinates
 */
export function generateTrailId(coordinates) {
  const firstPoint = coordinates[0];
  const lastPoint = coordinates[coordinates.length - 1];
  const hash = `${firstPoint[0].toFixed(4)}_${firstPoint[1].toFixed(4)}_${lastPoint[0].toFixed(4)}_${lastPoint[1].toFixed(4)}`;
  return `trail_${hash}`;
}

/**
 * Simplify trail coordinates (Douglas-Peucker algorithm)
 */
export function simplifyTrail(coordinates, tolerance = 0.0001) {
  if (coordinates.length <= 2) return coordinates;
  
  // Find the point with maximum distance from line between first and last points
  let maxDistance = 0;
  let maxIndex = 0;
  
  const firstPoint = { lng: coordinates[0][0], lat: coordinates[0][1] };
  const lastPoint = { lng: coordinates[coordinates.length - 1][0], lat: coordinates[coordinates.length - 1][1] };
  
  for (let i = 1; i < coordinates.length - 1; i++) {
    const point = { lng: coordinates[i][0], lat: coordinates[i][1] };
    const closestPoint = getClosestPointOnLine(point, firstPoint, lastPoint);
    const distance = calculateDistance(point.lat, point.lng, closestPoint.lat, closestPoint.lng);
    
    if (distance > maxDistance) {
      maxDistance = distance;
      maxIndex = i;
    }
  }
  
  // If max distance is greater than tolerance, recursively simplify
  if (maxDistance > tolerance) {
    const firstHalf = simplifyTrail(coordinates.slice(0, maxIndex + 1), tolerance);
    const secondHalf = simplifyTrail(coordinates.slice(maxIndex), tolerance);
    
    // Combine results, removing duplicate point
    return firstHalf.concat(secondHalf.slice(1));
  } else {
    // Return just the endpoints
    return [coordinates[0], coordinates[coordinates.length - 1]];
  }
}

/**
 * Get Nepal-specific location information
 */
export function getNepalLocationInfo(lat, lng) {
  // This could be expanded with actual administrative data
  const regions = [
    { name: 'Khumbu', bounds: { north: 28.1, south: 27.7, east: 86.9, west: 86.6 } },
    { name: 'Annapurna', bounds: { north: 28.8, south: 28.0, east: 84.2, west: 83.7 } },
    { name: 'Langtang', bounds: { north: 28.5, south: 28.0, east: 85.7, west: 85.2 } },
    { name: 'Kathmandu Valley', bounds: { north: 27.8, south: 27.6, east: 85.4, west: 85.2 } }
  ];
  
  for (const region of regions) {
    if (isPointInBounds(lat, lng, region.bounds)) {
      return {
        region: region.name,
        country: 'Nepal',
        isInNepal: true
      };
    }
  }
  
  return {
    region: 'Unknown',
    country: isWithinNepal(lat, lng) ? 'Nepal' : 'Unknown',
    isInNepal: isWithinNepal(lat, lng)
  };
}