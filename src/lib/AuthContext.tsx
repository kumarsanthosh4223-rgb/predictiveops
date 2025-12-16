import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";
import { api } from "./api";

interface AuthContextType {
    user: string | null;
    login: (u: string, p: string) => boolean;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<string | null>(null);

    useEffect(() => {
        // Restore session
        const storedUser = localStorage.getItem("predictiveOps_user");
        if (storedUser) {
            setUser(storedUser);
            api.initializeForUser(storedUser);
        }
    }, []);

    const login = (email: string, pass: string) => {
        // Mock Credentials (allow any valid email for demo purposes now)
        if (pass === "admin123") {
            setUser(email);
            localStorage.setItem("predictiveOps_user", email);
            api.initializeForUser(email);
            toast.success(`Welcome back, ${email}`);
            return true;
        }
        return false;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("predictiveOps_user");
        api.initializeForUser(null);
        toast.info("Logged out successfully");
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
