'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient, setStoredAuthToken, clearStoredAuthToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState(new Set());
  const [accessibleModules, setAccessibleModules] = useState([]);
  const [dynamicModules, setDynamicModules] = useState([]);
  const [permissionTree, setPermissionTree] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshPermissions = useCallback(async () => {
    if (!user) return;
    try {
      const [profile, permData] = await Promise.all([
        apiClient('/api/auth/me'),
        apiClient('/api/permissions/me')
      ]);
      if (profile?.user) setUser(profile.user);
      setPermissions(new Set(permData?.permissions || []));
      setAccessibleModules(permData?.modules || []);
      setDynamicModules(permData?.dynamicModules || []);
      setPermissionTree(permData?.permissionTree || []);
    } catch (err) {
      console.error('Failed to refresh permissions:', err);
    }
  }, [user]);

  useEffect(() => {
    async function initAuth() {
      try {
        const profile = await apiClient('/api/auth/me');
        setUser(profile.user);

        const permData = await apiClient('/api/permissions/me');
        if (permData) {
          const permSet = new Set(permData.permissions || []);
          setPermissions(permSet);
          setAccessibleModules(permData.modules || []);
          setDynamicModules(permData.dynamicModules || []);
          setPermissionTree(permData.permissionTree || []);
        }
      } catch (err) {
        console.error('Failed to restore session:', err);
        clearStoredAuthToken();
    setUser(null);
      } finally {
        setLoading(false);
      }
    }

    initAuth();
  }, []);

  useEffect(() => {
    if (!user) return undefined;

    function refreshWhenVisible() {
      if (document.visibilityState === 'visible') refreshPermissions();
    }

    window.addEventListener('focus', refreshWhenVisible);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      window.removeEventListener('focus', refreshWhenVisible);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [user, refreshPermissions]);

  // Login action
  async function login(email, password) {
    const res = await apiClient('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    if (res.user) {
      if (res.token) setStoredAuthToken(res.token);
      setUser(res.user);

      // Fetch permissions immediately
      const permData = await apiClient('/api/permissions/me');
      const permSet = new Set(permData.permissions || []);
      setPermissions(permSet);
      setAccessibleModules(permData.modules || []);
      setDynamicModules(permData.dynamicModules || []);
      setPermissionTree(permData.permissionTree || []);

      // Role-based redirection:
      // Owner OR explicitly granted Admin Console access -> /admin
      // Team Member -> /dashboard
      if (res.user.isOwner || (permData.modules || []).includes('admin_access')) {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
      return res.user;
    }
    throw new Error('Login failed: User profile missing');
  }

  // Register action (creates Organization + Owner)
  async function register(userData) {
    const res = await apiClient('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });

    if (res.user) {
      if (res.token) setStoredAuthToken(res.token);
      setUser(res.user);
      setPermissions(new Set(['*']));
      router.push('/admin');
      return res.user;
    }
    throw new Error('Registration failed');
  }

  // Logout action
  async function logout() {
    try {
      await apiClient('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors during logout so local session state still clears
    }
    clearStoredAuthToken();
    setUser(null);
    setPermissions(new Set());
    setAccessibleModules([]);
    setDynamicModules([]);
    setPermissionTree([]);
    router.push('/login');
  }

  // Check permission helper: can('leads', 'create')
  function can(moduleName, actionName) {
    if (!user) return false;
    if (user.isOwner || permissions.has('*')) return true;
    return permissions.has(`${moduleName}.${actionName}`);
  }

  // Check module access helper: hasModule('leads')
  function hasModule(moduleName) {
    if (!user) return false;
    if (user.isOwner || permissions.has('*')) return true;
    return accessibleModules.includes(moduleName);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        permissions,
        accessibleModules,
        dynamicModules,
        permissionTree,
        loading,
        refreshPermissions,
        login,
        register,
        logout,
        can,
        hasModule,
        isOwner: Boolean(user?.isOwner)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
