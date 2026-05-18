import React, { useState, useRef, useEffect } from 'react';
import { Camera, Navigation, MapPin, AlertTriangle, Mountain } from 'lucide-react';
import './ARPage.css';

function ARPage() {
  const videoRef = useRef(null);
  const [isARActive, setIsARActive] = useState(false);
  const [selectedTrail, setSelectedTrail] = useState(null);

  const trails = [
    { id: 1, name: 'Everest Base Camp', distance: '2.3 km', difficulty: 'Hard' },
    { id: 2, name: 'Annapurna Circuit', distance: '1.7 km', difficulty: 'Moderate' },
    { id: 3, name: 'Langtang Valley', distance: '3.1 km', difficulty: 'Easy' }
  ];

  const startAR = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsARActive(true);
      }
    } catch (error) {
      alert('Camera access required for AR navigation');
    }
  };

  const stopAR = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      setIsARActive(false);
    }
  };

  return (
    <div className="ar-page">
      {!isARActive ? (
        <div className="ar-menu">
          <div className="ar-header">
            <Camera size={48} />
            <h1>AR Navigation</h1>
            <p>Navigate trails with augmented reality guidance</p>
          </div>

          <div className="trail-selection">
            <h2>Select a Trail</h2>
            <div className="trail-list">
              {trails.map(trail => (
                <div 
                  key={trail.id}
                  className={`trail-card ${selectedTrail?.id === trail.id ? 'selected' : ''}`}
                  onClick={() => setSelectedTrail(trail)}
                >
                  <Mountain size={24} />
                  <div className="trail-info">
                    <h3>{trail.name}</h3>
                    <p>{trail.distance} • {trail.difficulty}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button 
            className="start-ar-btn"
            onClick={startAR}
            disabled={!selectedTrail}
          >
            <Camera size={20} />
            Start AR Navigation
          </button>
        </div>
      ) : (
        <div className="ar-view">
          <video ref={videoRef} autoPlay playsInline className="ar-camera" />
          
          <div className="ar-overlay">
            <div className="ar-header-bar">
              <div className="trail-name">
                <Navigation size={20} />
                {selectedTrail?.name}
              </div>
              <button className="stop-btn" onClick={stopAR}>Stop</button>
            </div>

            <div className="ar-waypoint">
              <MapPin size={32} />
              <p>Follow the trail markers</p>
              <span className="distance">{selectedTrail?.distance} ahead</span>
            </div>

            <div className="ar-alerts">
              <div className="alert">
                <AlertTriangle size={16} />
                <span>Weather: Clear skies</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ARPage;
