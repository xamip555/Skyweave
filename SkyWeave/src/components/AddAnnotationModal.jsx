import React, { useState } from 'react';
import { X, Check, MapPin } from 'lucide-react';

function AddAnnotationModal({ initialType = 'cultural', onSave, onClose, onPickLocation, pickedCoords }) {
  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');

  // Update coordinates when picked from map
  React.useEffect(() => {
    if (pickedCoords) {
      setLat(pickedCoords.lat.toFixed(6));
      setLng(pickedCoords.lng.toFixed(6));
    }
  }, [pickedCoords]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!title.trim() || !description.trim() || !lat || !lng) {
      alert('Please provide title, description and coordinates (lat,lng)');
      return;
    }

    const annotation = {
      type,
      title: title.trim(),
      description: description.trim(),
      coordinates: [parseFloat(lng), parseFloat(lat)],
      contributor: 'web-user',
      timestamp: new Date().toISOString()
    };

    try {
      await onSave(annotation);
    } catch (err) {
      // Let parent handle errors; we still close the modal
      console.error('Error saving annotation:', err);
    }
  };

  return (
    <div className="annotation-modal-backdrop">
      <div className="annotation-modal">
        <div className="modal-header">
          <h3>Add Community Annotation</h3>
          <button className="close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <label>
            Type
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="cultural">Cultural Site</option>
              <option value="water">Water Source</option>
              <option value="viewpoint">Viewpoint</option>
              <option value="hazard">Hazard Report</option>
            </select>
          </label>

          <label>
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>

          <label>
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </label>

          <div className="coords-row">
            <label>
              Latitude
              <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="27.7172" />
            </label>

            <label>
              Longitude
              <input value={lng} onChange={(e) => setLng(e.target.value)} placeholder="85.3240" />
            </label>
          </div>

          {onPickLocation && (
            <button type="button" className="btn btn-secondary pick-location-btn" onClick={onPickLocation}>
              <MapPin size={16} />
              Pick Location from Map
            </button>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Check size={14} />
              Save
            </button>
          </div>
        </form>

        <style jsx>{`
          .annotation-modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 60;
          }

          .annotation-modal {
            width: 520px;
            background: var(--bg-primary);
            border: 1px solid var(--border-light);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-lg);
            overflow: hidden;
          }

          .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: var(--spacing-md);
            border-bottom: 1px solid var(--border-light);
          }

          .modal-body {
            padding: var(--spacing-md);
            display: flex;
            flex-direction: column;
            gap: var(--spacing-sm);
          }

          label {
            display: flex;
            flex-direction: column;
            font-size: 0.9rem;
            color: var(--text-secondary);
          }

          input, textarea, select {
            margin-top: var(--spacing-xs);
            padding: var(--spacing-sm);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            background: var(--bg-secondary);
            color: var(--text-primary);
          }

          .coords-row {
            display: flex;
            gap: var(--spacing-sm);
          }

          .modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: var(--spacing-sm);
            margin-top: var(--spacing-sm);
          }

          .close-btn {
            background: none;
            border: none;
            color: var(--text-muted);
            cursor: pointer;
            padding: var(--spacing-xs);
          }

          .pick-location-btn {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: var(--spacing-xs);
          }
        `}</style>
      </div>
    </div>
  );
}

export default AddAnnotationModal;
