import React, { useState } from 'react';
import { Search, MapPin, AlertTriangle, Star, Plus, Filter } from 'lucide-react';
import MapView from '../components/MapView';
import AddAnnotationModal from '../components/AddAnnotationModal';
import './MapPage.css';

function MapPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [annotations, setAnnotations] = useState([]);

  const filters = [
    { id: 'all', label: 'All', icon: MapPin },
    { id: 'hazards', label: 'Hazards', icon: AlertTriangle },
    { id: 'cultural', label: 'Cultural', icon: Star }
  ];

  const trails = [
    { id: 1, name: 'Everest Base Camp', distance: '130 km', difficulty: 'Hard', status: 'Active' },
    { id: 2, name: 'Annapurna Circuit', distance: '160 km', difficulty: 'Moderate', status: 'Active' },
    { id: 3, name: 'Langtang Valley', distance: '70 km', difficulty: 'Easy', status: 'Active' }
  ];

  const filteredTrails = trails.filter(trail =>
    trail.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveAnnotation = (annotation) => {
    setAnnotations([...annotations, { id: Date.now(), ...annotation }]);
    setShowAddModal(false);
  };

  return (
    <div className="map-page">
      <div className="map-sidebar">
        <div className="sidebar-header">
          <h2>Trail Maps</h2>
          <p>Explore Nepal's unmapped trails</p>
        </div>

        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search trails..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          {filters.map(filter => (
            <button
              key={filter.id}
              className={`filter-tab ${selectedFilter === filter.id ? 'active' : ''}`}
              onClick={() => setSelectedFilter(filter.id)}
            >
              <filter.icon size={18} />
              {filter.label}
            </button>
          ))}
        </div>

        <div className="trail-list">
          {filteredTrails.map(trail => (
            <div key={trail.id} className="trail-card">
              <div className="trail-header">
                <h3>{trail.name}</h3>
                <span className={`status ${trail.status.toLowerCase()}`}>
                  {trail.status}
                </span>
              </div>
              <div className="trail-info">
                <span>{trail.distance}</span>
                <span>•</span>
                <span className={`difficulty ${trail.difficulty.toLowerCase()}`}>
                  {trail.difficulty}
                </span>
              </div>
            </div>
          ))}
        </div>

        <button className="add-annotation-btn" onClick={() => setShowAddModal(true)}>
          <Plus size={20} />
          Add Community Input
        </button>
      </div>

      <div className="map-container">
        <MapView annotations={annotations} />
      </div>

      {showAddModal && (
        <AddAnnotationModal
          onClose={() => setShowAddModal(false)}
          onSave={handleSaveAnnotation}
        />
      )}
    </div>
  );
}

export default MapPage;
