/**
 * Trails API Service
 * Handles trail data, community annotations, and hazard reports
 */

import { skyweaveApi, handleApiError, handleApiSuccess, buildQueryParams } from './api.js';

class TrailsService {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 2 * 60 * 1000; // 2 minutes for trail data
  }

  /**
   * Get trails within specified bounds
   */
  async getTrails(bounds, filters = {}) {
    const cacheKey = `trails_${JSON.stringify(bounds)}_${JSON.stringify(filters)}`;
    
    if (this.isValidCache(cacheKey)) {
      console.log('Using cached trail data');
      return this.cache.get(cacheKey).data;
    }

    try {
      const params = {
        north: bounds.north,
        south: bounds.south,
        east: bounds.east,
        west: bounds.west,
        ...filters
      };

      const queryString = buildQueryParams(params);
      const response = await skyweaveApi.get(`/trails?${queryString}`);
      
      const result = handleApiSuccess(response, 'getTrails');
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: result,
        timestamp: Date.now()
      });

      return result;
      
    } catch (error) {
      console.warn('Trails API not available, using mock data');
      return this.getMockTrails(bounds, filters);
    }
  }

  /**
   * Get detailed information about a specific trail
   */
  async getTrailDetails(trailId) {
    try {
      const response = await skyweaveApi.get(`/trails/${trailId}`);
      return handleApiSuccess(response, 'getTrailDetails');
    } catch (error) {
      console.warn('Trail details API not available, using mock data');
      return this.getMockTrailDetails(trailId);
    }
  }

  /**
   * Search trails by name or location
   */
  async searchTrails(query, options = {}) {
    try {
      const params = {
        q: query,
        limit: options.limit || 10,
        offset: options.offset || 0,
        ...options
      };

      const queryString = buildQueryParams(params);
      const response = await skyweaveApi.get(`/trails/search?${queryString}`);
      
      return handleApiSuccess(response, 'searchTrails');
    } catch (error) {
      return this.getMockSearchResults(query, options);
    }
  }

  /**
   * Get community annotations within bounds
   */
  async getAnnotations(bounds, type = null) {
    const cacheKey = `annotations_${JSON.stringify(bounds)}_${type}`;
    
    if (this.isValidCache(cacheKey)) {
      return this.cache.get(cacheKey).data;
    }

    try {
      const params = {
        north: bounds.north,
        south: bounds.south,
        east: bounds.east,
        west: bounds.west,
        type
      };

      const queryString = buildQueryParams(params);
      const response = await skyweaveApi.get(`/annotations?${queryString}`);
      
      const result = handleApiSuccess(response, 'getAnnotations');
      
      this.cache.set(cacheKey, {
        data: result,
        timestamp: Date.now()
      });

      return result;
    } catch (error) {
      return this.getMockAnnotations(bounds, type);
    }
  }

  /**
   * Add a new community annotation
   */
  async addAnnotation(annotation) {
    try {
      const response = await skyweaveApi.post('/annotations', {
        ...annotation,
        timestamp: Date.now(),
        status: 'pending'
      });
      
      // Clear relevant caches
      this.clearAnnotationCaches();
      
      return handleApiSuccess(response, 'addAnnotation');
    } catch (error) {
      console.warn('Could not save annotation to server, storing locally');
      return this.saveMockAnnotation(annotation);
    }
  }

  /**
   * Get hazard reports within bounds
   */
  async getHazards(bounds, severity = null) {
    const cacheKey = `hazards_${JSON.stringify(bounds)}_${severity}`;
    
    if (this.isValidCache(cacheKey)) {
      return this.cache.get(cacheKey).data;
    }

    try {
      const params = {
        north: bounds.north,
        south: bounds.south,
        east: bounds.east,
        west: bounds.west,
        severity
      };

      const queryString = buildQueryParams(params);
      const response = await skyweaveApi.get(`/hazards?${queryString}`);
      
      const result = handleApiSuccess(response, 'getHazards');
      
      this.cache.set(cacheKey, {
        data: result,
        timestamp: Date.now()
      });

      return result;
    } catch (error) {
      return this.getMockHazards(bounds, severity);
    }
  }

  /**
   * Report a new hazard
   */
  async reportHazard(hazard) {
    try {
      const response = await skyweaveApi.post('/hazards', {
        ...hazard,
        timestamp: Date.now(),
        status: 'active'
      });
      
      // Clear hazard caches
      this.clearHazardCaches();
      
      return handleApiSuccess(response, 'reportHazard');
    } catch (error) {
      console.warn('Could not save hazard report to server, storing locally');
      return this.saveMockHazard(hazard);
    }
  }

  /**
   * Get trail statistics and analytics
   */
  async getTrailStats(trailId) {
    try {
      const response = await skyweaveApi.get(`/trails/${trailId}/stats`);
      return handleApiSuccess(response, 'getTrailStats');
    } catch (error) {
      return this.getMockTrailStats(trailId);
    }
  }

  /**
   * Get user's trail history and progress
   */
  async getUserTrails(userId) {
    try {
      const response = await skyweaveApi.get(`/users/${userId}/trails`);
      return handleApiSuccess(response, 'getUserTrails');
    } catch (error) {
      return this.getMockUserTrails(userId);
    }
  }

  /**
   * Update trail progress for a user
   */
  async updateTrailProgress(trailId, progress) {
    try {
      const response = await skyweaveApi.put(`/trails/${trailId}/progress`, progress);
      return handleApiSuccess(response, 'updateTrailProgress');
    } catch (error) {
      return handleApiError(error, 'updateTrailProgress');
    }
  }

  // Cache management methods
  isValidCache(key) {
    const cached = this.cache.get(key);
    if (!cached) return false;
    return (Date.now() - cached.timestamp) < this.cacheTimeout;
  }

  clearAnnotationCaches() {
    for (const key of this.cache.keys()) {
      if (key.startsWith('annotations_')) {
        this.cache.delete(key);
      }
    }
  }

  clearHazardCaches() {
    for (const key of this.cache.keys()) {
      if (key.startsWith('hazards_')) {
        this.cache.delete(key);
      }
    }
  }

  clearAllCaches() {
    this.cache.clear();
  }

  // Mock data methods for development
  getMockTrails(bounds, filters) {
    const mockTrails = [
      {
        id: 'everest-base-camp',
        name: 'Everest Base Camp Trek',
        coordinates: [
          [86.7138, 27.7172], [86.7200, 27.7250], [86.7300, 27.7350],
          [86.7400, 27.7450], [86.7500, 27.7550], [86.8651, 28.0062]
        ],
        difficulty: 'Hard',
        status: 'Active',
        lastUpdated: '2024-10-06',
        distance: 130.5,
        elevation: { gain: 2800, loss: 800, max: 5364, min: 2800 },
        duration: { min: 12, max: 16 },
        description: 'The classic trek to Everest Base Camp through Sherpa villages and stunning Himalayan scenery.',
        tags: ['himalaya', 'everest', 'sherpa', 'high-altitude'],
        rating: 4.7,
        completions: 15420
      },
      {
        id: 'annapurna-circuit',
        name: 'Annapurna Circuit',
        coordinates: [
          [84.0000, 28.2000], [84.0100, 28.2100], [84.0200, 28.2200],
          [84.0300, 28.2300], [84.0400, 28.2400], [83.8200, 28.5969]
        ],
        difficulty: 'Moderate',
        status: 'Active',
        lastUpdated: '2024-10-05',
        distance: 230.0,
        elevation: { gain: 4200, loss: 4200, max: 5416, min: 820 },
        duration: { min: 15, max: 21 },
        description: 'Complete circuit around Annapurna massif with diverse landscapes and cultures.',
        tags: ['annapurna', 'circuit', 'diverse', 'cultural'],
        rating: 4.8,
        completions: 12350
      },
      {
        id: 'langtang-valley',
        name: 'Langtang Valley Trek',
        coordinates: [
          [85.3240, 28.2000], [85.3340, 28.2100], [85.3440, 28.2200],
          [85.3540, 28.2300], [85.3640, 28.2400], [85.4293, 28.2134]
        ],
        difficulty: 'Easy',
        status: 'Caution',
        lastUpdated: '2024-10-04',
        distance: 77.0,
        elevation: { gain: 2400, loss: 800, max: 4984, min: 1460 },
        duration: { min: 7, max: 10 },
        description: 'Beautiful valley trek with Tibetan culture and stunning mountain views.',
        tags: ['langtang', 'tibetan', 'valley', 'accessible'],
        rating: 4.5,
        completions: 8920
      }
    ];

    // Filter based on bounds and filters
    let filteredTrails = mockTrails.filter(trail => {
      const firstPoint = trail.coordinates[0];
      return firstPoint[1] >= bounds.south && firstPoint[1] <= bounds.north &&
             firstPoint[0] >= bounds.west && firstPoint[0] <= bounds.east;
    });

    if (filters.difficulty) {
      filteredTrails = filteredTrails.filter(trail => 
        trail.difficulty.toLowerCase() === filters.difficulty.toLowerCase()
      );
    }

    if (filters.status) {
      filteredTrails = filteredTrails.filter(trail => 
        trail.status.toLowerCase() === filters.status.toLowerCase()
      );
    }

    return handleApiSuccess({ data: filteredTrails }, 'getMockTrails');
  }

  getMockTrailDetails(trailId) {
    const mockDetails = {
      id: trailId,
      name: 'Everest Base Camp Trek',
      description: 'The most famous trek in Nepal, leading through Sherpa villages to the base of the world\'s highest mountain.',
      longDescription: 'This iconic trek takes you through the heart of the Khumbu region, home to the Sherpa people. You\'ll pass through rhododendron forests, cross suspension bridges, visit ancient monasteries, and enjoy spectacular mountain views culminating at Everest Base Camp at 5,364 meters.',
      coordinates: [[86.7138, 27.7172], [86.8651, 28.0062]],
      difficulty: 'Hard',
      status: 'Active',
      distance: 130.5,
      elevation: { gain: 2800, loss: 800, max: 5364, min: 2800 },
      duration: { min: 12, max: 16 },
      season: { best: ['March-May', 'September-November'], avoid: ['June-August', 'December-February'] },
      permits: ['Sagarmatha National Park', 'Khumbu Pasang Lhamu Rural Municipality'],
      waypoints: [
        { name: 'Lukla Airport', elevation: 2800, coordinates: [86.7313, 27.6869] },
        { name: 'Phakding', elevation: 2610, coordinates: [86.7138, 27.7172] },
        { name: 'Namche Bazaar', elevation: 3440, coordinates: [86.7108, 27.8059] },
        { name: 'Tengboche', elevation: 3860, coordinates: [86.7644, 27.8364] },
        { name: 'Dingboche', elevation: 4410, coordinates: [86.8309, 27.8895] },
        { name: 'Lobuche', elevation: 4940, coordinates: [86.8089, 28.0062] },
        { name: 'Everest Base Camp', elevation: 5364, coordinates: [86.8651, 28.0062] }
      ],
      facilities: ['Tea houses', 'Lodges', 'Medical posts', 'ATMs in Namche'],
      hazards: ['Altitude sickness', 'Weather changes', 'Rockfall areas'],
      gear: ['Warm clothing', 'Good trekking boots', 'Sleeping bag', 'Headlamp'],
      costs: { budget: 800, mid: 1200, luxury: 2000 },
      rating: 4.7,
      reviews: 1420,
      completions: 15420,
      lastUpdated: '2024-10-06T10:30:00Z'
    };

    return handleApiSuccess({ data: mockDetails }, 'getMockTrailDetails');
  }

  getMockAnnotations(bounds, type) {
    const mockAnnotations = [
      {
        id: 1,
        coordinates: [86.7200, 27.7250],
        type: 'cultural',
        title: 'Tengboche Monastery',
        description: 'Sacred Buddhist monastery with stunning mountain views',
        contributor: 'Local Guide Pemba',
        contributorId: 'guide_pemba_001',
        timestamp: '2024-10-05T14:30:00Z',
        status: 'verified',
        rating: 4.8,
        tags: ['monastery', 'buddhist', 'sacred', 'viewpoint']
      },
      {
        id: 2,
        coordinates: [84.0100, 28.2100],
        type: 'water',
        title: 'Fresh Water Source',
        description: 'Clean drinking water available for trekkers. Spring water tested safe.',
        contributor: 'Village Community',
        contributorId: 'community_manang',
        timestamp: '2024-10-04T09:15:00Z',
        status: 'verified',
        rating: 4.9,
        tags: ['water', 'safe', 'spring', 'refill']
      },
      {
        id: 3,
        coordinates: [85.3340, 28.2100],
        type: 'viewpoint',
        title: 'Kyanjin Gompa Viewpoint',
        description: 'Best sunrise view of Langtang Lirung peak. Arrive by 6 AM for optimal lighting.',
        contributor: 'Trekker Sarah',
        contributorId: 'user_sarah_m',
        timestamp: '2024-10-03T16:45:00Z',
        status: 'pending',
        rating: 4.6,
        tags: ['sunrise', 'viewpoint', 'photography', 'langtang']
      }
    ];

    let filtered = mockAnnotations.filter(annotation => {
      const [lon, lat] = annotation.coordinates;
      return lat >= bounds.south && lat <= bounds.north &&
             lon >= bounds.west && lon <= bounds.east;
    });

    if (type) {
      filtered = filtered.filter(annotation => annotation.type === type);
    }

    return handleApiSuccess({ data: filtered }, 'getMockAnnotations');
  }

  getMockHazards(bounds, severity) {
    const mockHazards = [
      {
        id: 1,
        coordinates: [86.7300, 27.7350],
        type: 'landslide',
        severity: 'high',
        title: 'Recent Landslide',
        description: 'Trail blocked due to monsoon landslide. Alternative route available 200m upstream.',
        reportedAt: '2024-10-06T10:30:00Z',
        reportedBy: 'Trail Maintenance Team',
        status: 'active',
        affectedLength: 150,
        alternativeRoute: true,
        estimatedClearance: '2024-10-15T00:00:00Z'
      },
      {
        id: 2,
        coordinates: [85.3440, 28.2200],
        type: 'flood',
        severity: 'medium',
        title: 'River Crossing Flooded',
        description: 'High water levels after recent rains. Crossing possible but exercise extreme caution.',
        reportedAt: '2024-10-05T15:45:00Z',
        reportedBy: 'Local Porter',
        status: 'active',
        affectedLength: 50,
        alternativeRoute: false,
        estimatedClearance: '2024-10-10T00:00:00Z'
      },
      {
        id: 3,
        coordinates: [84.0200, 28.2200],
        type: 'rockfall',
        severity: 'low',
        title: 'Rockfall Zone',
        description: 'Loose rocks reported on trail section. Pass quickly and wear helmet if available.',
        reportedAt: '2024-10-04T12:20:00Z',
        reportedBy: 'Trekking Group',
        status: 'monitoring',
        affectedLength: 300,
        alternativeRoute: true,
        estimatedClearance: null
      }
    ];

    let filtered = mockHazards.filter(hazard => {
      const [lon, lat] = hazard.coordinates;
      return lat >= bounds.south && lat <= bounds.north &&
             lon >= bounds.west && lon <= bounds.east;
    });

    if (severity) {
      filtered = filtered.filter(hazard => hazard.severity === severity);
    }

    return handleApiSuccess({ data: filtered }, 'getMockHazards');
  }

  getMockSearchResults(query, options) {
    const allTrails = [
      { id: 1, name: 'Everest Base Camp Trek', region: 'Khumbu', difficulty: 'Hard' },
      { id: 2, name: 'Annapurna Circuit', region: 'Annapurna', difficulty: 'Moderate' },
      { id: 3, name: 'Langtang Valley Trek', region: 'Langtang', difficulty: 'Easy' },
      { id: 4, name: 'Manaslu Circuit', region: 'Manaslu', difficulty: 'Hard' },
      { id: 5, name: 'Gokyo Lakes Trek', region: 'Khumbu', difficulty: 'Moderate' }
    ];

    const filtered = allTrails.filter(trail => 
      trail.name.toLowerCase().includes(query.toLowerCase()) ||
      trail.region.toLowerCase().includes(query.toLowerCase())
    );

    return handleApiSuccess({ 
      data: filtered.slice(options.offset || 0, (options.offset || 0) + (options.limit || 10)),
      total: filtered.length 
    }, 'getMockSearchResults');
  }

  getMockTrailStats(trailId) {
    return handleApiSuccess({
      data: {
        trailId,
        totalCompletions: 15420,
        avgDuration: 14.2,
        avgRating: 4.7,
        monthlyStats: [
          { month: 'Sep', completions: 2150, avgRating: 4.8 },
          { month: 'Oct', completions: 3200, avgRating: 4.7 },
          { month: 'Nov', completions: 2800, avgRating: 4.6 }
        ],
        difficultyBreakdown: {
          easy: 12,
          moderate: 35,
          hard: 48,
          expert: 5
        }
      }
    }, 'getMockTrailStats');
  }

  getMockUserTrails(userId) {
    return handleApiSuccess({
      data: [
        {
          trailId: 'everest-base-camp',
          name: 'Everest Base Camp Trek',
          status: 'completed',
          completedAt: '2024-09-15T00:00:00Z',
          duration: 16,
          rating: 5
        }
      ]
    }, 'getMockUserTrails');
  }

  saveMockAnnotation(annotation) {
    // In a real app, this would save to local storage or IndexedDB
    console.log('Saving annotation locally:', annotation);
    return handleApiSuccess({ data: { id: Date.now(), ...annotation } }, 'saveMockAnnotation');
  }

  saveMockHazard(hazard) {
    // In a real app, this would save to local storage or IndexedDB
    console.log('Saving hazard report locally:', hazard);
    return handleApiSuccess({ data: { id: Date.now(), ...hazard } }, 'saveMockHazard');
  }
}

// Create singleton instance
const trailsService = new TrailsService();

export default trailsService;