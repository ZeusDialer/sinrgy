
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Send, Bell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Mock data for Synergy clients a provider might have
const mockSynergyClients = [
    { id: "synergy-1", name: "Synergy Call Center Principal" },
    { id: "synergy-2", name: "Synergy Colaborador B (Energía)" },
    { id: "synergy-3", name: "Synergy Equipo Sur (Telefonía)" },
];

export default function ProveedorNotificacionesPage() {
  const { toast } = useToast();
  const [selectedClient, setSelectedClient] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient || !subject || !message) {
      toast({
        variant: "destructive",
        title: "Campos incompletos",
        description: "Por favor, selecciona un cliente y rellena el asunto y el mensaje.",
      });
      return;
    }

    console.log("Enviando notificación:", { selectedClient, subject, message });
    // Here you would call a flow to create a task in the backend
    
    toast({
        title: "Notificación Enviada",
        description: "La tarea ha sido creada para el equipo de Synergy y será gestionada a la brevedad.",
    });

    // Reset form
    setSelectedClient("");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold">Enviar Notificaciones y Tareas</h1>
            <p className="text-muted-foreground">
                Envíe notificaciones que se convertirán en tareas para nuestros equipos.
            </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bell /> Nueva Notificación</CardTitle>
          <CardDescription>Describa la gestión que necesita que realicemos y seleccione el cliente de Synergy al que aplica.</CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <Label htmlFor="client-select">Cliente Synergy de Destino</Label>
                    <Select value={selectedClient} onValueChange={setSelectedClient}>
                      <SelectTrigger id="client-select" className="mt-1">
                        <SelectValue placeholder="Seleccionar cliente al que notificar..." />
                      </SelectTrigger>
                      <SelectContent>
                        {mockSynergyClients.map(client => (
                            <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                </div>
                 <div>
                    <Label htmlFor="subject">Asunto</Label>
                    <Input 
                        id="subject" 
                        placeholder="Ej: Revisar documentación del contrato C-12345" 
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                    />
                </div>
                <div>
                    <Label htmlFor="message">Mensaje / Descripción de la Tarea</Label>
                    <Textarea 
                        id="message"
                        placeholder="Por favor, revisen la documentación adjunta al contrato C-12345 ya que parece estar incompleta. Necesitamos validación antes de proceder." 
                        className="min-h-[150px]"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                </div>
                <div className="flex justify-end">
                    <Button type="submit">
                        <Send className="mr-2 h-4 w-4"/>
                        Enviar Notificación
                    </Button>
                </div>
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
