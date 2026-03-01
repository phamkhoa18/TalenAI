"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, User, getAuthToken } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; message?: string }>;
  register: (fullName: string, email: string, password: string, confirmPassword: string) => Promise<{ success: boolean; message?: string; errors?: any }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Check if user is authenticated on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = getAuthToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await authApi.verifyToken();
      if (response.success && response.data?.user) {
        setUser(response.data.user);
      } else {
        authApi.logout();
      }
    } catch (error) {
      authApi.logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (
    email: string,
    password: string,
    rememberMe: boolean = false
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await authApi.login({ email, password, rememberMe });
      if (response.success && response.data) {
        setUser(response.data.user);
        return { success: true };
      }
      return {
        success: false,
        message: response.message || 'Đăng nhập thất bại',
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Lỗi đăng nhập',
      };
    }
  };

  const register = async (
    fullName: string,
    email: string,
    password: string,
    confirmPassword: string
  ): Promise<{ success: boolean; message?: string; errors?: any }> => {
    try {
      const response = await authApi.register({
        fullName,
        email,
        password,
        confirmPassword,
        agreeToTerms: true,
      });
      if (response.success && response.data) {
        setUser(response.data.user);
        return { success: true };
      }
      return {
        success: false,
        message: response.message || 'Đăng ký thất bại',
        errors: response.errors,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Lỗi đăng ký',
      };
    }
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
    router.push('/');
  };

  const refreshUser = async () => {
    const response = await authApi.verifyToken();
    if (response.success && response.data?.user) {
      setUser(response.data.user);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}












