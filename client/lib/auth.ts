import api from './api';
import { User, ApiResponse } from '@/types';

export interface SignupData {
  loginId: string;
  email: string;
  password: string;
}

export interface LoginData {
  loginId: string;
  password: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface VerifyOTPData {
  email: string;
  otp: string;
  newPassword: string;
}

export const authApi = {
  signup: async (data: SignupData): Promise<ApiResponse<User>> => {
    const response = await api.post<ApiResponse<User>>('/auth/signup', data);
    return response.data;
  },

  login: async (data: LoginData): Promise<ApiResponse<User>> => {
    const response = await api.post<ApiResponse<User>>('/auth/login', data);
    return response.data;
  },

  forgotPassword: async (data: ForgotPasswordData): Promise<ApiResponse<null>> => {
    const response = await api.post<ApiResponse<null>>('/auth/forgot-password', data);
    return response.data;
  },

  verifyOTP: async (data: VerifyOTPData): Promise<ApiResponse<null>> => {
    const response = await api.post<ApiResponse<null>>('/auth/verify-otp', data);
    return response.data;
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data;
  },

  logout: async (): Promise<ApiResponse<null>> => {
    const response = await api.post<ApiResponse<null>>('/auth/logout');
    return response.data;
  },
};

