/**
 * API Client for FastAPI backend
 * 
 * This module provides a typed client for communicating with the FastAPI backend.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const API_V1_PREFIX = '/api/v1';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    timeout: number = 10000
  ): Promise<T> {
    // Для health check используем корневой путь, для остальных - /api/v1
    const isHealthCheck = endpoint === '/health' || endpoint.startsWith('/health');
    const url = isHealthCheck 
      ? `${this.baseUrl}${endpoint}`
      : `${this.baseUrl}${API_V1_PREFIX}${endpoint}`;
    
    // Создаем AbortController для таймаута
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: response.statusText }));
        throw new Error(error.detail || `HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error(`Request timeout after ${timeout}ms`);
      }
      if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
        throw new Error(`Не удалось подключиться к серверу. Убедитесь, что backend запущен на ${this.baseUrl}`);
      }
      throw error;
    }
  }

  // User endpoints
  async createUser(data: {
    email: string;
    username?: string;
    name?: string;
    role?: string;
  }) {
    return this.request('/users/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getUser(userId: string) {
    return this.request(`/users/${userId}`);
  }

  // Health check
  async healthCheck() {
    return this.request('/health', {}, 5000); // 5 секунд для health check
  }

  // Comments endpoints
  async createComment(data: {
    topic_id?: string;
    post_id?: string;
    parent_id?: string;
    content: string;
  }) {
    // Используем Next.js API route для проксирования с аутентификацией
    const response = await fetch('/api/comments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: response.statusText }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async getTopicComments(topicId: string) {
    return this.request(`/comments/topic/${topicId}`);
  }

  async getPostComments(postId: string) {
    return this.request(`/comments/post/${postId}`);
  }

  // User endpoints (extended)
  async checkUsername(username: string, currentUserId?: string) {
    const params = new URLSearchParams({ username })
    if (currentUserId) {
      params.append('current_user_id', currentUserId)
    }
    return this.request(`/users/check-username/available?${params.toString()}`);
  }

  async getUserByUsername(username: string) {
    return this.request(`/users/username/${username}`);
  }

  async updateUser(userId: string, data: {
    username?: string;
    name?: string;
    avatar?: string;
  }) {
    return this.request(`/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new ApiClient();
