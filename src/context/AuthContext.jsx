import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

const STORAGE_USERS_KEY = "bikeRideRegisteredUsers";
const STORAGE_CURRENT_USER_KEY = "bikeRideCurrentUser";

// Initial demo users
const DEFAULT_USERS = [
  {
    id: "usr_demo_1",
    name: "Abishek Sivalingam",
    email: "abisheksivalingam2005@gmail.com",
    phone: "9876543210",
    dlNumber: "TN38 20220009876",
    password: "Password123"
  },
  {
    id: "usr_demo_2",
    name: "Rider Demo",
    email: "rider@bikeride.in",
    phone: "9123456780",
    dlNumber: "TN37 20210001234",
    password: "password"
  }
];

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USERS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    } catch {
      return DEFAULT_USERS;
    }
  });

  // Sync current user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
    }
  }, [currentUser]);

  // Sync users list to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  const signup = async (userData) => {
    const cleanEmail = userData.email.trim().toLowerCase();
    
    // Read freshest users from localStorage
    let currentStoredUsers = DEFAULT_USERS;
    try {
      const stored = localStorage.getItem(STORAGE_USERS_KEY);
      if (stored) currentStoredUsers = JSON.parse(stored);
    } catch (e) {
      console.warn("Failed to parse stored users", e);
    }

    const existing = currentStoredUsers.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      throw new Error("An account with this email address already exists. Please log in.");
    }

    const newUser = {
      id: `usr_${Date.now()}`,
      name: userData.name.trim(),
      email: cleanEmail,
      phone: userData.phone.trim(),
      dlNumber: userData.dlNumber ? userData.dlNumber.trim().toUpperCase() : "",
      password: userData.password,
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...currentStoredUsers, newUser];
    
    // Synchronously write to localStorage
    try {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(updatedUsers));
      const { password: _, ...safeUser } = newUser;
      localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(safeUser));
      
      setRegisteredUsers(updatedUsers);
      setCurrentUser(safeUser);
      return { success: true, user: safeUser };
    } catch (err) {
      console.error("Failed to save user to localStorage", err);
      throw new Error("Could not save account to local storage. Please check storage permissions.");
    }
  };

  const login = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    
    // Check fresh localStorage users as well
    let currentStoredUsers = registeredUsers;
    try {
      const stored = localStorage.getItem(STORAGE_USERS_KEY);
      if (stored) currentStoredUsers = JSON.parse(stored);
    } catch (e) {
      // fallback to state
    }

    const existing = currentStoredUsers.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );

    if (existing) {
      const { password: _, ...safeUser } = existing;
      localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(safeUser));
      setCurrentUser(safeUser);
      return { success: true, user: safeUser };
    }

    // If user exists with different password
    const emailMatch = currentStoredUsers.find((u) => u.email.toLowerCase() === cleanEmail);
    if (emailMatch) {
      throw new Error("Invalid password. Please check your credentials.");
    }

    throw new Error("No account found with this email address. Please sign up first.");
  };

  const loginDemo = async () => {
    const demo = DEFAULT_USERS[0];
    const { password: _, ...safeUser } = demo;
    localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(safeUser));
    setCurrentUser(safeUser);
    return { success: true, user: safeUser };
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
    setCurrentUser(null);
  };

  const updateProfile = (updatedData) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updatedData };
    setCurrentUser(updated);
    setRegisteredUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, ...updatedData } : u))
    );
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        registeredUsers,
        isLoggedIn: !!currentUser,
        login,
        loginDemo,
        signup,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
