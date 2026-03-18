'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  email?: string;
  phone?: string;
  name: string;
  password: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  loginWithCode: (identifier: string, code: string, type: 'email' | 'phone') => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  sendVerificationCode: (identifier: string, type: 'email' | 'phone') => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 模拟用户数据库
let mockUsers: User[] = [
  { email: 'demo@example.com', password: 'demo123', name: 'Demo User' },
  { email: 'admin@example.com', password: 'admin123', name: 'Admin User' }
];

// 模拟验证码存储
let verificationCodes: Record<string, { code: string; expiresAt: number }> = {};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    const savedUsers = localStorage.getItem('mockUsers');
    if (savedUsers) {
      mockUsers = JSON.parse(savedUsers);
    }
    setIsLoading(false);
  }, []);

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    setIsLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const existingUser = mockUsers.find(u => u.email === email);
    if (existingUser) {
      setIsLoading(false);
      return false;
    }
    
    const newUser = { email, password, name };
    mockUsers.push(newUser);
    localStorage.setItem('mockUsers', JSON.stringify(mockUsers));
    
    setUser(newUser);
    localStorage.setItem('user', JSON.stringify(newUser));
    setIsLoading(false);
    return true;
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const foundUser = mockUsers.find(u => u.email === email && u.password === password);
    
    if (foundUser) {
      const userData = { email: foundUser.email, name: foundUser.name, password: foundUser.password };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  };

  const loginWithCode = async (identifier: string, code: string, type: 'email' | 'phone'): Promise<boolean> => {
    setIsLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const storedCode = verificationCodes[identifier];
    if (!storedCode || storedCode.code !== code || Date.now() > storedCode.expiresAt) {
      setIsLoading(false);
      return false;
    }
    
    let foundUser = mockUsers.find(u => (type === 'email' && u.email === identifier) || (type === 'phone' && u.phone === identifier));
    
    if (!foundUser) {
      const name = type === 'email' ? identifier.split('@')[0] : identifier.slice(-4);
      foundUser = { 
        [type]: identifier, 
        name, 
        password: '' 
      };
      mockUsers.push(foundUser);
      localStorage.setItem('mockUsers', JSON.stringify(mockUsers));
    }
    
    const userData = { 
      email: foundUser.email, 
      phone: foundUser.phone, 
      name: foundUser.name, 
      password: foundUser.password 
    };
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    
    delete verificationCodes[identifier];
    setIsLoading(false);
    return true;
  };

  const sendVerificationCode = async (identifier: string, type: 'email' | 'phone'): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const code = Math.random().toString().slice(2, 8);
    const expiresAt = Date.now() + 5 * 60 * 1000;
    
    verificationCodes[identifier] = { code, expiresAt };
    
    console.log(`验证码已发送到 ${identifier}: ${code}`);
    
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        loginWithCode,
        register,
        sendVerificationCode,
        logout,
        isLoading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
