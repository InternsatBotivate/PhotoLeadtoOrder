import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(undefined);

const USER_STORAGE_KEY = 'order_to_lead_user';

// Hardcoded users
const USERS = {
  admin: {
    id: 'admin',
    password: 'admin123',
    name: 'Administrator',
    role: 'Admin',
    pageAccess: [
      'Dashboard', 'Lead', 'Requirement', 'Sample', 'Quotation',
      'Negotiation', 'FinalDecision', 'OrderPlace', 'SearchPhotographers',
      'Payment', 'UploadImage', 'Editing', 'QualityCheck', 'FinalDelivery', 'Settings'
    ]
  },
  user: {
    id: 'user',
    password: 'user123',
    name: 'User',
    role: 'User',
    pageAccess: [
      'Dashboard', 'Lead', 'Requirement', 'Sample', 'Quotation',
      'Negotiation', 'FinalDecision', 'OrderPlace', 'SearchPhotographers',
      'Payment', 'UploadImage', 'Editing', 'QualityCheck', 'FinalDelivery'
    ]
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Load user from localStorage on initial render
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error("Error loading user from storage:", err);
      localStorage.removeItem(USER_STORAGE_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (id, pass) => {
    try {
      const inputId = String(id).trim().toLowerCase();
      const inputPass = String(pass).trim();

      // Check hardcoded users
      const matchedUser = USERS[inputId];

      if (matchedUser && matchedUser.password === inputPass) {
        const userData = {
          id: matchedUser.id,
          name: matchedUser.name,
          role: matchedUser.role,
          pageAccess: matchedUser.pageAccess
        };

        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
        setUser(userData);
        return true;
      }

      return 'invalid';
    } catch (err) {
      console.error("Login error:", err);
      return 'error';
    }
  };

  const logout = () => {
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
