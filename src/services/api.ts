import axios, { AxiosResponse } from 'axios';
import { Question, QuestionFormData, ApiResponse, QuestionFilters } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const questionApi = {
  // Get all questions with filters
  getQuestions: async (filters: QuestionFilters = {}): Promise<ApiResponse<Question[]>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });
    
    const response: AxiosResponse<ApiResponse<Question[]>> = await api.get(`/questions?${params}`);
    return response.data;
  },

  // Get single question
  getQuestion: async (id: string): Promise<ApiResponse<Question>> => {
    const response: AxiosResponse<ApiResponse<Question>> = await api.get(`/questions/${id}`);
    return response.data;
  },

  // Create new question
  createQuestion: async (questionData: QuestionFormData): Promise<ApiResponse<Question>> => {
    const response: AxiosResponse<ApiResponse<Question>> = await api.post('/questions', questionData);
    return response.data;
  },

  // Update question
  updateQuestion: async (id: string, questionData: Partial<QuestionFormData>): Promise<ApiResponse<Question>> => {
    const response: AxiosResponse<ApiResponse<Question>> = await api.put(`/questions/${id}`, questionData);
    return response.data;
  },

  // Soft delete question
  deleteQuestion: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/questions/${id}`);
    return response.data;
  },

  // Hard delete question
  hardDeleteQuestion: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/questions/${id}/hard`);
    return response.data;
  },
};

export const authApi = {
  // Login (placeholder - backend doesn't have auth yet)
  login: async (email: string, password: string): Promise<{ token: string; user: any }> => {
    // For now, we'll simulate a successful login since the backend doesn't have auth
    // In a real implementation, this would call the backend auth endpoint
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          token: 'mock-jwt-token',
          user: {
            id: '1',
            email,
            name: 'Admin User',
            role: 'admin'
          }
        });
      }, 1000);
    });
  },

  // Logout
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },
};

export default api;
