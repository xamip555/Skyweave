import React, { useState } from 'react';
import { Camera, Map, Cpu, CheckCircle, AlertTriangle, Play, Pause } from 'lucide-react';
import DroneImageryFeed from '../components/DroneImageryFeed';
import MapView from '../components/MapView';
import './DroneMappingPage.css';

function DroneMappingPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedTrails, setDetectedTrails] = useState([]);
  const [stats, setStats] = useState({
    imagesProcessed: 0,
    trailsDetected: 0,
    accuracy: 0
  });
  const [viewMode, setViewMode] = useState('split'); // 'split', 'feed', 'map'

  const handleImageProcessed = ({ image, results }) => {
    setStats(prev => ({
      imagesProcessed: prev.imagesProcessed + 1,
      trailsDetected: prev.trailsDetected + (results.paths?.length || 0),
      accuracy: results.confidence || prev.accuracy
    }));

    if (results.paths && results.paths.length > 0) {
      const newTrails = results.paths.map((path, index) => ({
        id: `trail-${Date.now()}-${index}`,
        name: `AI Trail #${detectedTrails.length + index + 1}`,
        coordinates: path.coordinates,
        confidence: results.confidence,
        status: 'Detected'
      }));
      setDetectedTrails(prev => [...prev, ...newTrails]);
    }
  };

  return (
    <div className="drone-mapping-page">
      <div className="page-header">
        <div className="header-left">
          <Camera size={32} />
          <div>
            <h1>Drone Mapping</h1>
            <p>AI-powered trail detection from aerial imagery</p>
          </div>
        </div>

        <div className="view-controls">
          <button
            className={`view-btn ${viewMode === 'feed' ? 'active' : ''}`}
            onClick={() => setViewMode('feed')}
          >
            <Camera size={18} />
            Feed
          </button>
          <button
            className={`view-btn ${viewMode === 'split' ? 'active' : ''}`}
            onClick={() => setViewMode('split')}
          >
            <Map size={18} />
            Split
          </button>
          <button
            className={`view-btn ${viewMode === 'map' ? 'active' : ''}`}
            onClick={() => setViewMode('map')}
          >
            <Map size={18} />
            Map
          </button>
        </div>
      </div>

      <div className="stats-bar">
        <div className="stat-card">
          <Camera size={20} />
          <div>
            <span className="stat-value">{stats.imagesProcessed}</span>
            <span className="stat-label">Images Processed</span>
          </div>
        </div>

        <div className="stat-card">
          <CheckCircle size={20} />
          <div>
            <span className="stat-value">{stats.trailsDetected}</span>
            <span className="stat-label">Trails Detected</span>
          </div>
        </div>

        <div className="stat-card">
          <Cpu size={20} />
          <div>
            <span className="stat-value">{(stats.accuracy * 100).toFixed(0)}%</span>
            <span className="stat-label">Accuracy</span>
          </div>
        </div>

        <button
          className="processing-toggle"
          onClick={() => setIsProcessing(!isProcessing)}
        >
          {isProcessing ? (
            <>
              <Pause size={18} />
              Pause
            </>
          ) : (
            <>
              <Play size={18} />
              Start
            </>
          )}
        </button>
      </div>

      <div className={`content-area ${viewMode}`}>
        {(viewMode === 'feed' || viewMode === 'split') && (
          <div className="feed-panel">
            <DroneImageryFeed
              onImageProcessed={handleImageProcessed}
              isProcessing={isProcessing}
            />
          </div>
        )}

        {(viewMode === 'map' || viewMode === 'split') && (
          <div className="map-panel">
            <MapView trails={detectedTrails} />
            
            <div className="detected-trails-list">
              <h3>Detected Trails ({detectedTrails.length})</h3>
              <div className="trails-scroll">
                {detectedTrails.length === 0 ? (
                  <p className="empty-state">No trails detected yet. Start processing images.</p>
                ) : (
                  detectedTrails.map(trail => (
                    <div key={trail.id} className="detected-trail-item">
                      <CheckCircle size={16} />
                      <div>
                        <span className="trail-name">{trail.name}</span>
                        <span className="trail-confidence">
                          {(trail.confidence * 100).toFixed(0)}% confidence
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DroneMappingPage;
