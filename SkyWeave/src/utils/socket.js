import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectInterval = 5000;
    this.eventListeners = new Map();
  }

  connect(serverUrl = import.meta.env.VITE_SOCKET_URL || 'ws://localhost:3001') {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    console.log('Connecting to socket server:', serverUrl);

    this.socket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    this.setupEventHandlers();
  }

  setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to socket server:', this.socket.id);
      this.reconnectAttempts = 0;
      this.emit('connection_status', { connected: true, id: this.socket.id });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from socket server:', reason);
      this.emit('connection_status', { connected: false, reason });
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.handleReconnection();
    });

    // SkyWeave specific events
    this.socket.on('trail_update', (data) => {
      console.log('Trail update received:', data);
      this.emit('trail_update', data);
    });

    this.socket.on('hazard_alert', (data) => {
      console.log('Hazard alert received:', data);
      this.emit('hazard_alert', data);
    });

    this.socket.on('community_annotation', (data) => {
      console.log('Community annotation received:', data);
      this.emit('community_annotation', data);
    });

    this.socket.on('weather_update', (data) => {
      console.log('Weather update received:', data);
      this.emit('weather_update', data);
    });

    this.socket.on('drone_data', (data) => {
      console.log('Drone data received:', data);
      this.emit('drone_data', data);
    });

    this.socket.on('user_location', (data) => {
      console.log('User location update:', data);
      this.emit('user_location', data);
    });
  }

  handleReconnection() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        if (!this.socket?.connected) {
          this.connect();
        }
      }, this.reconnectInterval);
    } else {
      console.error('Maximum reconnection attempts reached');
      this.emit('connection_failed', { attempts: this.reconnectAttempts });
    }
  }

  disconnect() {
    if (this.socket) {
      console.log('Disconnecting from socket server');
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Event emission
  emit(event, data) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  // Event subscription
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);

    // Return unsubscribe function
    return () => {
      const listeners = this.eventListeners.get(event);
      if (listeners) {
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    };
  }

  // Remove event listener
  off(event, callback) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  // Send data to server
  send(event, data) {
    if (this.socket?.connected) {
      console.log(`Sending ${event}:`, data);
      this.socket.emit(event, data);
    } else {
      console.warn(`Cannot send ${event}: Socket not connected`);
    }
  }

  // SkyWeave specific methods
  joinTrailRoom(trailId) {
    this.send('join_trail_room', { trailId });
  }

  leaveTrailRoom(trailId) {
    this.send('leave_trail_room', { trailId });
  }

  updateUserLocation(location) {
    this.send('user_location_update', {
      lat: location.lat,
      lng: location.lng,
      accuracy: location.accuracy,
      timestamp: Date.now()
    });
  }

  reportHazard(hazard) {
    this.send('report_hazard', {
      ...hazard,
      timestamp: Date.now(),
      reporterId: this.socket?.id
    });
  }

  addCommunityAnnotation(annotation) {
    this.send('add_annotation', {
      ...annotation,
      timestamp: Date.now(),
      contributorId: this.socket?.id
    });
  }

  requestTrailData(bounds) {
    this.send('request_trail_data', {
      bounds,
      timestamp: Date.now()
    });
  }

  subscribeToWeatherUpdates(location) {
    this.send('subscribe_weather', {
      lat: location.lat,
      lng: location.lng,
      radius: 10 // km
    });
  }

  unsubscribeFromWeatherUpdates() {
    this.send('unsubscribe_weather');
  }

  // Connection status
  isConnected() {
    return this.socket?.connected || false;
  }

  getConnectionId() {
    return this.socket?.id || null;
  }
}

// Create singleton instance
const socketService = new SocketService();

// Auto-connect when module is loaded (can be disabled if needed)
if (typeof window !== 'undefined') {
  // Only connect in browser environment
  socketService.connect();
  
  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    socketService.disconnect();
  });
}

export default socketService;

// Export specific methods for convenience
export const {
  connect,
  disconnect,
  on,
  off,
  send,
  joinTrailRoom,
  leaveTrailRoom,
  updateUserLocation,
  reportHazard,
  addCommunityAnnotation,
  requestTrailData,
  subscribeToWeatherUpdates,
  unsubscribeFromWeatherUpdates,
  isConnected,
  getConnectionId
} = socketService;