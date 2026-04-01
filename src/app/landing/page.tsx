
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const [message, setMessage] = useState("Cargando...");

  useEffect(() => {
    fetch("/api/landing") // <-- Llamada al backend a través del proxy
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Error HTTP: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => setMessage(data.message || "No se recibió mensaje."))
      .catch((err) => {
        console.error("Error al conectar con el backend:", err);
        setMessage("Error al conectar con el backend.");
      });
  }, []);

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1 className="text-3xl font-bold mb-4">Frontend Next.js 🚀</h1>
      <p className="text-lg">
        Respuesta del backend: <span className="font-semibold text-primary">{message}</span>
      </p>
    </main>
  );
}
