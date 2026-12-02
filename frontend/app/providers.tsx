"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

type AuthContextType = {
    isAuthenticated: boolean;
    login: (token:string) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export default function Providers({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        async function checkAuth() {
            const token = localStorage.getItem("token");

            if (!token) {
                setIsAuthenticated(false);
                return;
            }

            const response = await fetch(
                "http://localhost:3002/api/admin/verify",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.ok) {
                setIsAuthenticated(true);
            } else {
                setIsAuthenticated(false);
                localStorage.removeItem("token");
            }
        }

        checkAuth();
    }, []);

    function login(token: string) {
        localStorage.setItem("token", token);
        setIsAuthenticated(true);
    }

    function logout() {
        localStorage.removeItem("token");
        setIsAuthenticated(false);
    }

    return (
        <AuthContext.Provider 
            value={{ 
                isAuthenticated,
                login,
                logout
            }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside Providers");
    }

    return context;
}