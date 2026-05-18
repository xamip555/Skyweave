import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, Play, Pause, Square, Upload, Download, 
  MapPin, Maximize2, RotateCw, Zap, Cpu
} from 'lucide-react';
import './DroneImageryFeed.css';

function DroneImageryFeed({ onImageProcessed, onTrailDetected }) {
  const [isLive, setIsLive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedImages, setCapturedImages] = useState([]);
  const [currentImage, setCurrentImage] = useState(null);
  const [droneStatus, setDroneStatus] = useState({
    altitude: 0,
    speed: 0,
    battery: 100,
    gpsLock: true,
    location: { lat: 27.7172, lng: 85.324 }
  });
  const [detectionResults, setDetectionResults] = useState(null);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Simulate drone telemetry data
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      setDroneStatus(prev => ({
        altitude: Math.random() * 100 + 50, // 50-150m
        speed: Math.random() * 10 + 5, // 5-15 km/h
        battery: Math.max(0, prev.battery - 0.1),
        gpsLock: true,
        location: {
          lat: prev.location.lat + (Math.random() - 0.5) * 0.001,
          lng: prev.location.lng + (Math.random() - 0.5) * 0.001
        }
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [isLive]);

  const startLiveFeed = async () => {
    try {
      // Simulate starting drone camera feed
      setIsLive(true);
      setDroneStatus(prev => ({ ...prev, battery: 100 }));
      
      // In real implementation, this would connect to drone SDK
      console.log('Drone feed started');
    } catch (error) {
      console.error('Failed to start drone feed:', error);
      alert('Failed to connect to drone');
    }
  };

  const stopLiveFeed = () => {
    setIsLive(false);
    console.log('Drone feed stopped');
  };

  const captureImage = async () => {
    if (!isLive) return;

    setIsProcessing(true);

    // Simulate image capture
    const simulatedImage = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      location: { ...droneStatus.location },
      altitude: droneStatus.altitude,
      url: `/api/drone/images/${Date.now()}.jpg`, // Simulated
      thumbnail: `https://source.unsplash.com/random/800x600/?nepal,mountain,trail&t=${Date.now()}`,
      processed: false
    };

    setCapturedImages(prev => [simulatedImage, ...prev]);
    setCurrentImage(simulatedImage);

    // Simulate processing delay
    setTimeout(() => {
      processImageWithCV(simulatedImage);
    }, 1500);
  };

  const processImageWithCV = async (image) => {
    setIsProcessing(true);

    try {
      // Simulate computer vision processing
      // In real implementation, this would call TensorFlow.js model
      await new Promise(resolve => setTimeout(resolve, 2000));

      const results = {
        trailsDetected: Math.floor(Math.random() * 3) + 1,
        hazardsFound: Math.random() > 0.7 ? 1 : 0,
        landmarksIdentified: Math.floor(Math.random() * 2),
        confidence: (Math.random() * 0.3 + 0.7).toFixed(2), // 70-100%
        paths: [
          {
            coordinates: generateTrailPath(image.location),
            width: Math.random() * 2 + 1, // 1-3m
            surface: ['dirt', 'gravel', 'rock'][Math.floor(Math.random() * 3)]
          }
        ],
        hazards: Math.random() > 0.7 ? [{
          type: ['landslide', 'flood', 'erosion'][Math.floor(Math.random() * 3)],
          location: image.location,
          severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)]
        }] : []
      };

      setDetectionResults(results);

      // Update image as processed
      setCapturedImages(prev => prev.map(img => 
        img.id === image.id ? { ...img, processed: true, results } : img
      ));

      // Callback to parent components
      if (onImageProcessed) {
        onImageProcessed({ image, results });
      }

      if (onTrailDetected && results.paths.length > 0) {
        onTrailDetected(results.paths);
      }

    } catch (error) {
      console.error('CV processing failed:', error);
      alert('Failed to process image');
    } finally {
      setIsProcessing(false);
    }
  };

  const generateTrailPath = (startLocation) => {
    // Generate a simulated trail path
    const points = [];
    let lat = startLocation.lat;
    let lng = startLocation.lng;

    for (let i = 0; i < 10; i++) {
      points.push([lng, lat]);
      lat += (Math.random() - 0.5) * 0.001;
      lng += (Math.random() - 0.5) * 0.001;
    }

    return points;
  };

  const uploadImageForProcessing = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const uploadedImage = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        location: droneStatus.location,
        altitude: 0,
        url: e.target.result,
        thumbnail: e.target.result,
        processed: false,
        uploaded: true
      };

      setCapturedImages(prev => [uploadedImage, ...prev]);
      setCurrentImage(uploadedImage);
      processImageWithCV(uploadedImage);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="drone-imagery-feed">
      {/* Header */}
      <div className="feed-header">
        <div className="header-left">
          <Camera size={24} />
          <div>
            <h2>Drone Imagery Feed</h2>
            <p>Real-time aerial imagery capture and processing</p>
          </div>
        </div>
        
        <div className="drone-status-badge">
          <div className={`status-indicator ${isLive ? 'live' : 'offline'}`} />
          <span>{isLive ? 'Live' : 'Offline'}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="feed-content">
        {/* Live Feed / Current Image */}
        <div className="feed-viewer">
          {currentImage ? (
            <div className="image-viewer">
              <img src={currentImage.thumbnail} alt="Drone capture" />
              
              {isProcessing && (
                <div className="processing-overlay">
                  <div className="processing-spinner">
                    <Cpu size={48} />
                  </div>
                  <p>Processing with Computer Vision...</p>
                </div>
              )}

              {detectionResults && (
                <div className="detection-overlay">
                  <div className="detection-stats">
                    <div className="stat">
                      <span className="label">Trails Detected</span>
                      <span className="value">{detectionResults.trailsDetected}</span>
                    </div>
                    <div className="stat">
                      <span className="label">Hazards Found</span>
                      <span className="value hazard">{detectionResults.hazardsFound}</span>
                    </div>
                    <div className="stat">
                      <span className="label">Confidence</span>
                      <span className="value">{(detectionResults.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="feed-placeholder">
              <Camera size={64} />
              <p>No image selected</p>
              <p className="hint">Start live feed or upload an image</p>
            </div>
          )}
        </div>

        {/* Telemetry Data */}
        {isLive && (
          <div className="telemetry-panel">
            <h3>Drone Telemetry</h3>
            <div className="telemetry-grid">
              <div className="telemetry-item">
                <span className="label">Altitude</span>
                <span className="value">{droneStatus.altitude.toFixed(1)}m</span>
              </div>
              <div className="telemetry-item">
                <span className="label">Speed</span>
                <span className="value">{droneStatus.speed.toFixed(1)} km/h</span>
              </div>
              <div className="telemetry-item">
                <span className="label">Battery</span>
                <span className="value">{droneStatus.battery.toFixed(0)}%</span>
              </div>
              <div className="telemetry-item">
                <span className="label">GPS</span>
                <span className="value">
                  {droneStatus.gpsLock ? '✓ Locked' : '✗ No Lock'}
                </span>
              </div>
              <div className="telemetry-item full-width">
                <span className="label">Location</span>
                <span className="value">
                  {droneStatus.location.lat.toFixed(4)}, {droneStatus.location.lng.toFixed(4)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="feed-controls">
        <div className="control-group">
          {!isLive ? (
            <button className="btn btn-primary" onClick={startLiveFeed}>
              <Play size={20} />
              Start Live Feed
            </button>
          ) : (
            <>
              <button className="btn btn-danger" onClick={stopLiveFeed}>
                <Square size={20} />
                Stop Feed
              </button>
              <button 
                className="btn btn-success" 
                onClick={captureImage}
                disabled={isProcessing}
              >
                <Camera size={20} />
                Capture & Process
              </button>
            </>
          )}
        </div>

        <div className="control-group">
          <label className="btn btn-secondary upload-btn">
            <Upload size={20} />
            Upload Image
            <input 
              type="file" 
              accept="image/*" 
              onChange={uploadImageForProcessing}
              style={{ display: 'none' }}
            />
          </label>
        </div>
      </div>

      {/* Captured Images Gallery */}
      {capturedImages.length > 0 && (
        <div className="images-gallery">
          <h3>Captured Images ({capturedImages.length})</h3>
          <div className="gallery-grid">
            {capturedImages.map(image => (
              <div 
                key={image.id} 
                className={`gallery-item ${currentImage?.id === image.id ? 'active' : ''}`}
                onClick={() => {
                  setCurrentImage(image);
                  setDetectionResults(image.results || null);
                }}
              >
                <img src={image.thumbnail} alt="Capture" />
                <div className="gallery-item-info">
                  <span className="timestamp">
                    {new Date(image.timestamp).toLocaleTimeString()}
                  </span>
                  {image.processed && (
                    <span className="processed-badge">✓ Processed</span>
                  )}
                  {image.uploaded && (
                    <span className="uploaded-badge">↑ Uploaded</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default DroneImageryFeed;
