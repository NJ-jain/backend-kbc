export interface Option {
  label: string; // 'A', 'B', 'C', 'D'
  text: string;
}

export interface Question {
  _id: string;
  questionText: string;
  options: Option[];
  correctIndex: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  targetAudience: 'male' | 'female' | 'kids';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionFormData {
  questionText: string;
  options: Option[];
  correctIndex: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  targetAudience: 'male' | 'female' | 'kids';
  isActive: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
}

export interface QuestionFilters {
  q?: string;
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  targetAudience?: 'male' | 'female' | 'kids';
  isActive?: boolean;
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}
