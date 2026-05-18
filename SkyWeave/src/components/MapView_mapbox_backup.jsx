import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertTriangle, MapPin, Mountain, Droplets, Camera, Users } from 'lucide-react';
import trailsService from '../services/trailsService.js';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom marker icons
const createCustomIcon = (emoji, color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background: ${color}; border: 2px solid ${color}; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.2);">${emoji}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

// Map click handler component
function MapClickHandler({ onMapClick, pickingLocation }) {
  useMapEvents({
    click: (e) => {
      if (onMapClick && pickingLocation) {
        onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    },
  });
  return null;
}

function MapView({ onTrailSelect, selectedTrail, annotations = [], hazards = [], onMapClick, pickingLocation }) {
  const mapRef = useRef(null);
  const [trailsData, setTrailsData] = useState([]);
  const [communityAnnotations, setCommunityAnnotations] = useState([]);
  const [hazardReports, setHazardReports] = useState([]);

  // Load trail data from API
  useEffect(() => {
    loadTrailData();
  }, []);

  const loadTrailData = async () => {
    try {
      const bounds = {
        north: 30.4227,
        south: 26.3478,
        east: 88.1748,
        west: 80.0558
      };
      
      const result = await trailsService.getTrails(bounds);
      if (result.success) {
        setTrailsData(result.data);
      }
      
      const annotationsResult = await trailsService.getAnnotations(bounds);
      if (annotationsResult.success) {
        setCommunityAnnotations(annotationsResult.data);
      }
      
      const hazardsResult = await trailsService.getHazards(bounds);
      if (hazardsResult.success) {
        setHazardReports(hazardsResult.data);
      }
    } catch (error) {
      console.error('Error loading trail data:', error);
    }
  };

  // Sample trail data for Nepal (fallback)
  const sampleTrails = [
    {
      id: 'everest-base-camp',
      name: 'Everest Base Camp Trek',
      coordinates: [
        [27.7172, 86.7138], [27.7250, 86.7200], [27.7350, 86.7300],
        [27.7450, 86.7400], [27.7550, 86.7500], [28.0062, 86.8651]
      ],
      difficulty: 'Hard',
      status: 'Active',
      lastUpdated: '2024-10-06'
    },
    {
      id: 'annapurna-circuit',
      name: 'Annapurna Circuit',
      coordinates: [
        [28.2000, 84.0000], [28.2100, 84.0100], [28.2200, 84.0200],
        [28.2300, 84.0300], [28.2400, 84.0400], [28.5969, 83.8200]
      ],
      difficulty: 'Moderate',
      status: 'Active',
      lastUpdated: '2024-10-05'
    },
    {
      id: 'langtang-valley',
      name: 'Langtang Valley Trek',
      coordinates: [
        [28.2000, 85.3240], [28.2100, 85.3340], [28.2200, 85.3440],
        [28.2300, 85.3540], [28.2400, 85.3640], [28.2134, 85.4293]
      ],
      difficulty: 'Easy',
      status: 'Caution',
      lastUpdated: '2024-10-04'
    }
  ];

  // Sample community annotations
  const sampleAnnotations = [
    {
      id: 1,
      coordinates: [27.7250, 86.7200],
      type: 'cultural',
      title: 'Tengboche Monastery',
      description: 'Sacred Buddhist monastery with stunning mountain views',
      contributor: 'Local Guide Pemba',
      icon: Mountain
    },
    {
      id: 2,
      coordinates: [28.2100, 84.0100],
      type: 'water',
      title: 'Fresh Water Source',
      description: 'Clean drinking water available for trekkers',
      contributor: 'Village Community',
      icon: Droplets
    },
    {
      id: 3,
      coordinates: [28.2100, 85.3340],
      type: 'viewpoint',
      title: 'Kyanjin Gompa Viewpoint',
      description: 'Best sunrise view of Langtang Lirung',
      contributor: 'Trekker Sarah',
      icon: Camera
    }
  ];

  // Sample hazard data
  const sampleHazards = [
    {
      id: 1,
      coordinates: [27.7350, 86.7300],
      type: 'landslide',
      severity: 'high',
      title: 'Recent Landslide',
      description: 'Trail blocked due to monsoon landslide. Alternative route available.',
      reportedAt: '2024-10-06T10:30:00Z'
    },
    {
      id: 2,
      coordinates: [28.2200, 85.3440],
      type: 'flood',
      severity: 'medium',
      title: 'River Crossing Flooded',
      description: 'High water levels after recent rains. Exercise caution.',
      reportedAt: '2024-10-05T15:45:00Z'
    }
  ];

  useEffect(() => {
    if (map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/outdoors-v12',
      center: [85.324, 27.7172], // Center on Nepal
      zoom: 7,
      pitch: 45,
      bearing: 0
    });

    map.current.on('load', () => {
      setMapLoaded(true);
      
      // Add terrain and sky
      map.current.addSource('mapbox-dem', {
        type: 'raster-dem',
        url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
        tileSize: 512,
        maxzoom: 14
      });
      
      map.current.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });
      map.current.addLayer({
        id: 'sky',
        type: 'sky',
        paint: {
          'sky-type': 'atmosphere',
          'sky-atmosphere-sun': [0.0, 0.0],
          'sky-atmosphere-sun-intensity': 15
        }
      });

      // Add trail layers
      addTrailLayers();
      addAnnotations();
      addHazards();
    });

    // Handle map clicks for location picking
    const handleMapClickEvent = (e) => {
      if (onMapClick) {
        onMapClick({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      }
    };

    map.current.on('click', handleMapClickEvent);

    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);

  // Update cursor when in picking mode
  useEffect(() => {
    if (map.current) {
      map.current.getCanvas().style.cursor = pickingLocation ? 'crosshair' : '';
    }
  }, [pickingLocation]);

  const addTrailLayers = () => {
    const activeTrails = trailsData.length > 0 ? trailsData : sampleTrails;
    activeTrails.forEach((trail, index) => {
      const sourceId = `trail-${trail.id}`;
      const layerId = `trail-line-${trail.id}`;

      // Add trail source
      map.current.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {
            name: trail.name,
            difficulty: trail.difficulty,
            status: trail.status
          },
          geometry: {
            type: 'LineString',
            coordinates: trail.coordinates
          }
        }
      });

      // Add trail line
      map.current.addLayer({
        id: layerId,
        type: 'line',
        source: sourceId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': trail.status === 'Active' ? '#059669' : 
                       trail.status === 'Caution' ? '#d97706' : '#dc2626',
          'line-width': 4,
          'line-opacity': 0.8
        }
      });

      // Add click event for trail selection
      map.current.on('click', layerId, (e) => {
        if (onTrailSelect) {
          onTrailSelect(trail);
        }
        
        // Show trail popup
        const popup = new mapboxgl.Popup()
          .setLngLat(e.lngLat)
          .setHTML(`
            <div class="trail-popup">
              <h3>${trail.name}</h3>
              <p><strong>Difficulty:</strong> ${trail.difficulty}</p>
              <p><strong>Status:</strong> <span class="status-${trail.status.toLowerCase()}">${trail.status}</span></p>
              <p><strong>Last Updated:</strong> ${trail.lastUpdated}</p>
              <button class="btn btn-sm btn-primary" onclick="window.selectTrail('${trail.id}')">
                View Details
              </button>
            </div>
          `)
          .addTo(map.current);

        setActivePopup(popup);
      });

      // Change cursor on hover
      map.current.on('mouseenter', layerId, () => {
        map.current.getCanvas().style.cursor = 'pointer';
      });

      map.current.on('mouseleave', layerId, () => {
        map.current.getCanvas().style.cursor = '';
      });
    });
  };

  const addAnnotations = () => {
    // Prefer annotations passed in as props (from MapPage) so community contributions appear realtime.
    const activeAnnotations = (annotations && annotations.length > 0)
      ? annotations
      : (communityAnnotations.length > 0 ? communityAnnotations : sampleAnnotations);
    activeAnnotations.forEach(annotation => {
      const IconComponent = annotation.icon;
      
      // Create custom marker element
      const el = document.createElement('div');
      el.className = 'annotation-marker';
      el.innerHTML = `
        <div class="marker-icon annotation-${annotation.type}">
          ${IconComponent === Mountain ? '⛰️' : 
            IconComponent === Droplets ? '💧' : 
            IconComponent === Camera ? '📷' : '📍'}
        </div>
      `;

      // Add marker to map
      const marker = new mapboxgl.Marker(el)
        .setLngLat(annotation.coordinates)
        .addTo(map.current);

      // Add popup on click
      el.addEventListener('click', () => {
        const popup = new mapboxgl.Popup()
          .setLngLat(annotation.coordinates)
          .setHTML(`
            <div class="annotation-popup">
              <h4>${annotation.title}</h4>
              <p>${annotation.description}</p>
              <small>Contributed by: ${annotation.contributor}</small>
            </div>
          `)
          .addTo(map.current);

        setActivePopup(popup);
      });
    });
  };

  const addHazards = () => {
    // Prefer hazards passed via props when available
    const activeHazards = (hazards && hazards.length > 0)
      ? hazards
      : (hazardReports.length > 0 ? hazardReports : sampleHazards);
    activeHazards.forEach(hazard => {
      // Create hazard marker
      const el = document.createElement('div');
      el.className = 'hazard-marker';
      el.innerHTML = `
        <div class="marker-icon hazard-${hazard.severity}">
          ⚠️
        </div>
      `;

      const marker = new mapboxgl.Marker(el)
        .setLngLat(hazard.coordinates)
        .addTo(map.current);

      // Add popup
      el.addEventListener('click', () => {
        const popup = new mapboxgl.Popup()
          .setLngLat(hazard.coordinates)
          .setHTML(`
            <div class="hazard-popup">
              <h4>${hazard.title}</h4>
              <p>${hazard.description}</p>
              <div class="hazard-meta">
                <span class="severity-badge severity-${hazard.severity}">
                  ${hazard.severity.toUpperCase()} RISK
                </span>
                <small>Reported: ${new Date(hazard.reportedAt).toLocaleDateString()}</small>
              </div>
            </div>
          `)
          .addTo(map.current);

        setActivePopup(popup);
      });
    });
  };

  // Expose trail selection function globally
  useEffect(() => {
    window.selectTrail = (trailId) => {
      const activeTrails = trailsData.length > 0 ? trailsData : sampleTrails;
      const trail = activeTrails.find(t => t.id === trailId);
      if (trail && onTrailSelect) {
        onTrailSelect(trail);
      }
      if (activePopup) {
        activePopup.remove();
      }
    };

    return () => {
      delete window.selectTrail;
    };
  }, [onTrailSelect, activePopup, trailsData]);

  return (
    <div className="map-container">
      <div ref={mapContainer} className="map" />
      
      {pickingLocation && (
        <div className="picking-indicator">
          <MapPin size={20} />
          <span>Click on the map to pick a location</span>
        </div>
      )}
      
      <style jsx>{`
        .map-container {
          position: relative;
          width: 100%;
          height: 100%;
        }

        .map {
          width: 100%;
          height: 100%;
        }

        .picking-indicator {
          position: absolute;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--primary-color);
          color: white;
          padding: var(--spacing-sm) var(--spacing-lg);
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-lg);
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          font-weight: 500;
          z-index: 10;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }

        :global(.annotation-marker),
        :global(.hazard-marker) {
          cursor: pointer;
        }

        :global(.marker-icon) {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          box-shadow: var(--shadow-md);
          transition: transform 0.2s ease;
        }

        :global(.marker-icon:hover) {
          transform: scale(1.1);
        }

        :global(.annotation-cultural) {
          background: #fef3c7;
          border: 2px solid #d97706;
        }

        :global(.annotation-water) {
          background: #dbeafe;
          border: 2px solid #2563eb;
        }

        :global(.annotation-viewpoint) {
          background: #f3e8ff;
          border: 2px solid #7c3aed;
        }

        :global(.hazard-high) {
          background: #fee2e2;
          border: 2px solid #dc2626;
        }

        :global(.hazard-medium) {
          background: #fef3c7;
          border: 2px solid #d97706;
        }

        :global(.hazard-low) {
          background: #dcfce7;
          border: 2px solid #059669;
        }

        :global(.trail-popup),
        :global(.annotation-popup),
        :global(.hazard-popup) {
          font-family: 'Inter', sans-serif;
        }

        :global(.trail-popup h3),
        :global(.annotation-popup h4),
        :global(.hazard-popup h4) {
          margin: 0 0 8px 0;
          color: var(--text-primary);
        }

        :global(.trail-popup p),
        :global(.annotation-popup p),
        :global(.hazard-popup p) {
          margin: 4px 0;
          color: var(--text-secondary);
          font-size: 14px;
        }

        :global(.status-active) {
          color: var(--success-color);
          font-weight: 600;
        }

        :global(.status-caution) {
          color: var(--warning-color);
          font-weight: 600;
        }

        :global(.status-closed) {
          color: var(--danger-color);
          font-weight: 600;
        }

        :global(.severity-badge) {
          display: inline-block;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }

        :global(.severity-high) {
          background: var(--danger-color);
          color: white;
        }

        :global(.severity-medium) {
          background: var(--warning-color);
          color: white;
        }

        :global(.severity-low) {
          background: var(--success-color);
          color: white;
        }

        :global(.hazard-meta) {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 8px;
          padding-top: 8px;
          border-top: 1px solid var(--border-light);
        }

        :global(.hazard-meta small) {
          color: var(--text-muted);
          font-size: 12px;
        }
      `}</style>
    </div>
  );
}

export default MapView;