import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMapEvents, useMap, ZoomControl, ScaleControl, Rectangle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapView.css';
import { MapPin, Mountain, Droplets, Camera, Layers, Crosshair, Navigation, ZoomIn, ZoomOut } from 'lucide-react';
import trailsService from '../services/trailsService.js';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom marker icons
const createCustomIcon = (emoji, bgColor, borderColor) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background: ${bgColor}; border: 2px solid ${borderColor}; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.2);">${emoji}</div>`,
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

// Geolocation handler component
function GeolocationHandler({ onLocationFound }) {
  const map = useMap();

  const locateUser = () => {
    map.locate({ setView: true, maxZoom: 13 });
  };

  useEffect(() => {
    map.on('locationfound', (e) => {
      if (onLocationFound) {
        onLocationFound(e.latlng);
      }
    });

    map.on('locationerror', (e) => {
      console.error('Location access denied:', e.message);
    });

    return () => {
      map.off('locationfound');
      map.off('locationerror');
    };
  }, [map, onLocationFound]);

  return null;
}

// Map layer switcher component
function LayerSwitcher({ currentLayer, onLayerChange }) {
  const layers = [
    { id: 'osm', name: 'Street Map', url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' },
    { id: 'topo', name: 'Topographic', url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png' },
    { id: 'satellite', name: 'Satellite', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}' },
  ];

  return (
    <div className="layer-switcher">
      <Layers size={18} />
      <select value={currentLayer} onChange={(e) => onLayerChange(e.target.value)}>
        {layers.map(layer => (
          <option key={layer.id} value={layer.id}>{layer.name}</option>
        ))}
      </select>
    </div>
  );
}

function MapView({ onTrailSelect, selectedTrail, annotations = [], hazards = [], onMapClick, pickingLocation, additionalTrails = [], additionalHazards = [] }) {
  const mapRef = useRef(null);
  const [trailsData, setTrailsData] = useState([]);
  const [communityAnnotations, setCommunityAnnotations] = useState([]);
  const [hazardReports, setHazardReports] = useState([]);
  const [currentLayer, setCurrentLayer] = useState('osm');
  const [userLocation, setUserLocation] = useState(null);
  const [showTrails, setShowTrails] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showHazards, setShowHazards] = useState(true);
  const [showNepalRegion, setShowNepalRegion] = useState(true);

  console.log('MapView component rendering...');

  // Nepal major cities for reference
  const nepalCities = [
    { name: 'Kathmandu', coordinates: [27.7172, 85.3240], icon: '🏛️' },
    { name: 'Pokhara', coordinates: [28.2096, 83.9856], icon: '🏔️' },
    { name: 'Chitwan', coordinates: [27.5291, 84.3542], icon: '🌳' },
    { name: 'Lumbini', coordinates: [27.4833, 83.2764], icon: '☸️' },
  ];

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

  // Sample trail data for Nepal (fallback) - Note: Leaflet uses [lat, lng] format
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
      icon: '⛰️',
      bgColor: '#fef3c7',
      borderColor: '#d97706'
    },
    {
      id: 2,
      coordinates: [28.2100, 84.0100],
      type: 'water',
      title: 'Fresh Water Source',
      description: 'Clean drinking water available for trekkers',
      contributor: 'Village Community',
      icon: '💧',
      bgColor: '#dbeafe',
      borderColor: '#2563eb'
    },
    {
      id: 3,
      coordinates: [28.2100, 85.3340],
      type: 'viewpoint',
      title: 'Kyanjin Gompa Viewpoint',
      description: 'Best sunrise view of Langtang Lirung',
      contributor: 'Trekker Sarah',
      icon: '📷',
      bgColor: '#f3e8ff',
      borderColor: '#7c3aed'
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
      reportedAt: '2024-10-06T10:30:00Z',
      bgColor: '#fee2e2',
      borderColor: '#dc2626'
    },
    {
      id: 2,
      coordinates: [28.2200, 85.3440],
      type: 'flood',
      severity: 'medium',
      title: 'River Crossing Flooded',
      description: 'High water levels after recent rains. Exercise caution.',
      reportedAt: '2024-10-05T15:45:00Z',
      bgColor: '#fef3c7',
      borderColor: '#d97706'
    }
  ];

  // Determine which data to use - merge with additional trails/hazards from drone
  const baseTrails = trailsData.length > 0 ? trailsData : sampleTrails;
  const activeTrails = [...baseTrails, ...additionalTrails];
  
  const activeAnnotations = (annotations && annotations.length > 0)
    ? annotations
    : (communityAnnotations.length > 0 ? communityAnnotations : sampleAnnotations);
    
  const baseHazards = (hazards && hazards.length > 0)
    ? hazards
    : (hazardReports.length > 0 ? hazardReports : sampleHazards);
  const activeHazards = [...baseHazards, ...additionalHazards];

  // Get trail color based on status
  const getTrailColor = (status) => {
    switch (status) {
      case 'Active': return '#059669';
      case 'Caution': return '#d97706';
      case 'Closed': return '#dc2626';
      default: return '#059669';
    }
  };

  // Get tile layer config
  const getTileLayerConfig = () => {
    switch (currentLayer) {
      case 'topo':
        return {
          url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
          attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
        };
      case 'satellite':
        return {
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          attribution: '&copy; <a href="https://www.esri.com/">Esri</a>'
        };
      default:
        return {
          url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        };
    }
  };

  const tileConfig = getTileLayerConfig();

  // Asia bounds - show broader region with Nepal in focus
  const asiaBounds = [
    [10.0, 65.0],    // Southwest (Southern India)
    [40.0, 100.0]    // Northeast (Tibet/China)
  ];

  // Nepal specific bounds for reference
  const nepalBounds = [
    [26.3478, 80.0558], // Southwest coordinates
    [30.4227, 88.1748]  // Northeast coordinates
  ];

  return (
    <div className="map-container">
      {/* Map Controls Overlay */}
      <div className="map-controls-overlay">
        <LayerSwitcher currentLayer={currentLayer} onLayerChange={setCurrentLayer} />
        
        <div className="map-toggle-controls">
          <button 
            className={`toggle-btn ${showTrails ? 'active' : ''}`}
            onClick={() => setShowTrails(!showTrails)}
            title="Toggle Trails"
          >
            <Mountain size={16} />
            Trails
          </button>
          <button 
            className={`toggle-btn ${showAnnotations ? 'active' : ''}`}
            onClick={() => setShowAnnotations(!showAnnotations)}
            title="Toggle Annotations"
          >
            <Camera size={16} />
            Points
          </button>
          <button 
            className={`toggle-btn ${showHazards ? 'active' : ''}`}
            onClick={() => setShowHazards(!showHazards)}
            title="Toggle Hazards"
          >
            ⚠️ Hazards
          </button>
        </div>
      </div>

      <MapContainer
        center={[28.3949, 84.1240]} // Center of Nepal
        zoom={6}
        minZoom={4}
        maxZoom={15}
        maxBounds={asiaBounds}
        maxBoundsViscosity={0.8} // Softer restriction to allow Asia view
        style={{ height: '100%', width: '100%' }}
        zoomControl={false} // We'll add custom positioning
        ref={mapRef}
      >
        {/* Tile Layer */}
        <TileLayer
          key={currentLayer}
          attribution={tileConfig.attribution}
          url={tileConfig.url}
        />

        {/* Zoom Control - positioned bottom right */}
        <ZoomControl position="bottomright" />
        
        {/* Scale Control */}
        <ScaleControl position="bottomleft" />

        {/* Map click handler for location picking */}
        <MapClickHandler onMapClick={onMapClick} pickingLocation={pickingLocation} />

        {/* Geolocation handler */}
        <GeolocationHandler onLocationFound={setUserLocation} />

        {/* Nepal major cities markers */}
        {nepalCities.map((city) => (
          <Marker
            key={city.name}
            position={city.coordinates}
            icon={createCustomIcon(city.icon, '#ffffff', '#1f2937')}
          >
            <Popup>
              <div>
                <strong style={{ fontSize: '14px' }}>{city.name}</strong>
                <p style={{ margin: '4px 0', fontSize: '12px', color: '#6b7280' }}>
                  Major City
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* User location marker */}
        {userLocation && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={createCustomIcon('📍', '#3b82f6', '#1d4ed8')}
          >
            <Popup>
              <div>
                <strong>Your Location</strong>
                <p style={{ margin: '4px 0', fontSize: '12px' }}>
                  {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Nepal boundary highlight */}
        {showNepalRegion && (
          <Rectangle
            bounds={[
              [26.3478, 80.0558],  // Southwest corner of Nepal
              [30.4227, 88.1748]   // Northeast corner of Nepal
            ]}
            pathOptions={{
              color: '#ef4444',      // Red border
              weight: 3,
              opacity: 0.8,
              fillOpacity: 0,        // No fill, just border
              dashArray: '10, 5'     // Dashed line for subtle emphasis
            }}
          >
            <Popup>
              <div>
                <strong>🇳🇵 Nepal</strong>
                <p style={{ margin: '4px 0', fontSize: '12px' }}>
                  Primary Focus Region
                </p>
                <p style={{ margin: '0', fontSize: '11px', color: '#666' }}>
                  Area: ~147,516 km²
                </p>
              </div>
            </Popup>
          </Rectangle>
        )}

        {/* Render trails */}
        {showTrails && activeTrails.map((trail) => (
          <Polyline
            key={trail.id}
            positions={trail.coordinates}
            pathOptions={{
              color: getTrailColor(trail.status),
              weight: 4,
              opacity: 0.8
            }}
            eventHandlers={{
              click: () => {
                if (onTrailSelect) {
                  onTrailSelect(trail);
                }
              },
              mouseover: (e) => {
                e.target.setStyle({ weight: 6, opacity: 1 });
              },
              mouseout: (e) => {
                e.target.setStyle({ weight: 4, opacity: 0.8 });
              }
            }}
          >
            <Popup>
              <div className="trail-popup">
                <h3 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{trail.name}</h3>
                <p style={{ margin: '4px 0' }}><strong>Difficulty:</strong> {trail.difficulty}</p>
                <p style={{ margin: '4px 0' }}>
                  <strong>Status:</strong>{' '}
                  <span style={{ 
                    color: getTrailColor(trail.status), 
                    fontWeight: 600 
                  }}>
                    {trail.status}
                  </span>
                </p>
                <p style={{ margin: '4px 0' }}><strong>Last Updated:</strong> {trail.lastUpdated}</p>
              </div>
            </Popup>
          </Polyline>
        ))}

        {/* Render community annotations */}
        {showAnnotations && activeAnnotations.map((annotation) => (
          <Marker
            key={annotation.id}
            position={annotation.coordinates}
            icon={createCustomIcon(
              annotation.icon || '📍',
              annotation.bgColor || '#f3e8ff',
              annotation.borderColor || '#7c3aed'
            )}
          >
            <Popup>
              <div className="annotation-popup">
                <h4 style={{ margin: '0 0 8px 0', fontSize: '14px' }}>{annotation.title}</h4>
                <p style={{ margin: '4px 0', fontSize: '13px' }}>{annotation.description}</p>
                <small style={{ color: '#6b7280', fontSize: '12px' }}>
                  Contributed by: {annotation.contributor}
                </small>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Render hazards */}
        {showHazards && activeHazards.map((hazard) => (
          <Marker
            key={hazard.id}
            position={hazard.coordinates}
            icon={createCustomIcon(
              '⚠️',
              hazard.bgColor || '#fee2e2',
              hazard.borderColor || '#dc2626'
            )}
          >
            <Popup>
              <div className="hazard-popup">
                <h4 style={{ margin: '0 0 8px 0', fontSize: '14px' }}>{hazard.title}</h4>
                <p style={{ margin: '4px 0', fontSize: '13px' }}>{hazard.description}</p>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginTop: '8px',
                  paddingTop: '8px',
                  borderTop: '1px solid #e5e7eb'
                }}>
                  <span style={{
                    display: 'inline-block',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    background: hazard.severity === 'high' ? '#dc2626' : '#d97706',
                    color: 'white'
                  }}>
                    {hazard.severity} RISK
                  </span>
                  <small style={{ color: '#6b7280', fontSize: '12px' }}>
                    Reported: {new Date(hazard.reportedAt).toLocaleDateString()}
                  </small>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {pickingLocation && (
        <div className="picking-indicator">
          <MapPin size={20} />
          <span>Click on the map to pick a location</span>
        </div>
      )}

      {/* Nepal Region Info */}
      <div className="nepal-info-badge">
        <Mountain size={16} />
        <span>Nepal Region</span>
      </div>
    </div>
  );
}

export default MapView;
