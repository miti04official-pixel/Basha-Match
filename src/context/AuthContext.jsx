import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// Read a JSON response safely. On a misconfigured deployment the API can
// return an HTML page (e.g. Vercel's "The page could not be found"), which
// would otherwise surface as a confusing "Unexpected token '<'" error.
async function parseJsonResponse(res) {
  const text = await res.text();
  const contentType = (res.headers.get('content-type') || '').toLowerCase();

  if (!contentType.includes('application/json')) {
    throw new Error(
      'Cannot reach the BasaMatch API. The server returned an HTML page instead of JSON. ' +
      'Make sure the backend API is running/deployed, then try again.'
    );
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error('The server returned an invalid response. Please try again.');
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('basamatch_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('basamatch_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('basamatch_user');
    }
  }, [user]);

  const authFetch = async (url, options = {}) => {
    const headers = {
      ...(options.headers || {}),
    };
    if (user?.token) {
      headers['Authorization'] = `Bearer ${user.token}`;
    }
    return fetch(url, { ...options, headers });
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await parseJsonResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'Failed to sign in');
      }
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role = 'renter') => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await parseJsonResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create account');
      }
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('basamatch_user');
  };

  const quickLoginAsDemo = async (role = 'renter') => {
    const email = role === 'owner' ? 'owner@basamatch.com' : 'demo@basamatch.com';
    return await login(email, 'password123');
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await authFetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData)
      });
      const data = await parseJsonResponse(res);
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const toggleSaveProperty = async (propertyId) => {
    if (!user) return { success: false, error: 'Sign in required' };
    try {
      const res = await authFetch(`/api/user/saved-properties/${propertyId}`, {
        method: 'POST'
      });
      const data = await parseJsonResponse(res);
      if (res.ok) {
        setUser(prev => ({
          ...prev,
          savedProperties: data.savedProperties
        }));
        return { success: true, isSaved: data.isSaved };
      }
      return { success: false };
    } catch {
      return { success: false };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      logout,
      quickLoginAsDemo,
      authFetch,
      updateProfile,
      toggleSaveProperty
    }}>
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
