// Complete API service with all endpoints 
// src/services/apiService.js
const BASE_URL = 'http://192.168.1.101:5000/api';

class ApiService {
  constructor() {
    this.token = null;
  }

  setToken(token) {
    this.token = token;
  }

  async request(endpoint, options = {}) {
    const url = `${BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });
      return await response.json();
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // Auth endpoints
  async login(username, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout() {
    return this.request('/auth/logout', { method: 'POST' });
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  // Items endpoints
  async getItems(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/items${queryString ? `?${queryString}` : ''}`);
  }

  async getItem(id) {
    return this.request(`/items/${id}`);
  }

  async createItem(itemData) {
    return this.request('/items', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  }

  async updateItem(id, itemData) {
    return this.request(`/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(itemData),
    });
  }

  async deleteItem(id) {
    return this.request(`/items/${id}`, { method: 'DELETE' });
  }

  async getMyItems(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/items/user/my-items${queryString ? `?${queryString}` : ''}`);
  }

  // Search endpoints
  async searchItems(query, filters = {}) {
    const params = { q: query, ...filters };
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/search/advanced?${queryString}`);
  }

  // Messages endpoints
  async getInboxMessages(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/messages/inbox${queryString ? `?${queryString}` : ''}`);
  }

  async getSentMessages(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/messages/sent${queryString ? `?${queryString}` : ''}`);
  }

  async sendMessage(messageData) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async markMessageRead(id) {
    return this.request(`/messages/${id}/read`, { method: 'PUT' });
  }

  // Notifications endpoints
  async getNotifications(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/notifications${queryString ? `?${queryString}` : ''}`);
  }

  async markNotificationRead(id) {
    return this.request(`/notifications/${id}/read`, { method: 'PUT' });
  }

  async markAllNotificationsRead() {
    return this.request('/notifications/mark-all-read', { method: 'PUT' });
  }

  // Categories
  async getCategories() {
    return this.request('/categories');
  }

  // User profile
  async updateProfile(userData) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async getUserStats() {
    return this.request('/users/stats');
  }

async markAsFound(itemId) {
  try {
    const currentUser = await this.getCurrentUser();
    const userId = currentUser?.user?.id;

    if (!userId) {
      throw new Error('Current user ID not found');
    }

    // Use relative path only - this.request already handles the base URL
    const url = `/items/${itemId}/found`;
    console.log('Making request to:', url);

    const response = await this.request(url, {
      method: 'PUT',
      body: JSON.stringify({ userID: userId }),
      headers: { 'Content-Type': 'application/json' },
    });

    if (response.status === 'error' || !response.success) {
      throw new Error(response.message || response.error || 'Failed to mark item as found');
    }

    return response;
    
  } catch (error) {
    console.error('Error marking item as found:', error);
    throw error;
  }
}

}

export const apiService = new ApiService();