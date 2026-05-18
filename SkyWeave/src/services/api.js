/**
 * Centralized API service for SkyWeave
 * Handles all external API communications
 */

import axios from 'axios';
import config from '../config/index.js';

// Create axios instances for different services
const createApiInstance = (baseURL, timeout = config.api.timeout) => {
  const instance = axios.create({
    baseURL,
    timeout,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor
  instance.interceptors.request.use(
    (config) => {
      // Add auth token if available
      const token = localStorage.getItem('skyweave_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    },
    (error) => {
      console.error('API Request Error:', error);
      return Promise.reject(error);
    }
  );

  // Response interceptor
  instance.interceptors.response.use(
    (response) => {
      console.log(`API Response: ${response.status} ${response.config.url}`);
      return response;
    },
    (error) => {
      console.error('API Response Error:', error.response?.data || error.message);
      
      // Handle common errors
      if (error.response?.status === 401) {
        // Unauthorized - clear token and redirect to login
        localStorage.removeItem('skyweave_token');
        window.location.href = '/login';
      }
      
      return Promise.reject(error);
    }
  );

  return instance;
};

// API instances
export const skyweaveApi = createApiInstance(config.api.baseUrl);

export const weatherApi = createApiInstance(
  config.weather.baseUrl,
  15000
);

// Generic API error handler
export const handleApiError = (error, context = '') => {
  const message = error.response?.data?.message || error.message || 'An error occurred';
  const status = error.response?.status || 0;
  
  console.error(`API Error ${context}:`, { message, status, error });
  
  return {
    success: false,
    error: true,
    message,
    status,
    data: null
  };
};

// Generic API success handler
export const handleApiSuccess = (response, context = '') => {
  console.log(`API Success ${context}:`, response.status);
  
  return {
    success: true,
    error: false,
    message: 'Success',
    status: response.status,
    data: response.data
  };
};

// Utility function to build query parameters
export const buildQueryParams = (params) => {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      searchParams.append(key, value);
    }
  });
  
  return searchParams.toString();
};

export default {
  skyweaveApi,
  weatherApi,
  handleApiError,
  handleApiSuccess,
  buildQueryParams
};