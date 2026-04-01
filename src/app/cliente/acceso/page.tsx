
"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Loader2 } from "lucide-react";

// Mock function to simulate finding a user by email from the token
const findUserByEmail = async (email: string) => {
    if (email === 'info@clientefinal.com') {
        return { username: 'cliente', name: 'Cliente Final S.L.', email: 'info@clientefinal.com' };
    }
    // In a real app, you would query your database
    return null;
}

export default function ClienteAccessPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { login } = useAuth();
    const [message, setMessage] = useState("Verificando acceso, por favor espere...");
    const [error, setError] = useState(false);

    useEffect(() => {
        const token = searchParams.get('token');

        if (!token) {
            setError(true);
            setMessage("Token de acceso no válido o ausente.");
            return;
        }

        const verifyToken = async () => {
            try {
                // Decode the token (in this case, from base64)
                const decodedEmail = atob(token);
                
                // Find the user associated with the token
                const clientUser = await findUserByEmail(decodedEmail);

                if (clientUser) {
                    // Log the user in with their specific data and role
                    login(clientUser, 'Cliente');
                    
                    setMessage("Acceso concedido. Redirigiendo a su portal...");
                    router.push('/cliente/dashboard');
                } else {
                    setError(true);
                    setMessage("Acceso denegado. El enlace no es válido o ha expirado.");
                }
            } catch (e) {
                console.error("Token verification failed", e);
                setError(true);
                setMessage("El enlace de acceso está dañado o no es válido.");
            }
        };

        verifyToken();

    }, [searchParams, login, router]);

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
            <div className="flex flex-col items-center gap-4">
                {!error && <Loader2 className="h-12 w-12 animate-spin text-primary" />}
                <p className={`text-lg font-medium ${error ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {message}
                </p>
            </div>
        </div>
    );
}
