
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, FileCheck, Truck, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockNotifications = [
    {
        id: 1,
        icon: FileCheck,
        title: "Tu pedido #SH-12345 ha sido confirmado",
        description: "Hemos recibido tu pedido y lo estamos preparando para el envío. Te notificaremos cuando esté en camino.",
        date: "Hace 2 horas",
        read: false,
    },
    {
        id: 2,
        icon: Truck,
        title: "¡Tu envío está en camino!",
        description: "El pedido #SH-12344 ha salido de nuestro almacén. La fecha de entrega estimada es mañana.",
        date: "Ayer",
        read: true,
    },
    {
        id: 3,
        icon: AlertTriangle,
        title: "Recordatorio de Pago",
        description: "Tu factura del servicio de luz por 45.50€ vence en 3 días. Realiza el pago para evitar interrupciones.",
        date: "Hace 3 días",
        read: true,
    },
];


export default function ClienteNotificacionesPage() {
    const [notifications, setNotifications] = React.useState(mockNotifications);

    const markAsRead = (id: number) => {
        setNotifications(
            notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
    };

  return (
    <div className="flex-1 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Centro de Notificaciones</CardTitle>
          <CardDescription>
            Aquí encontrarás todas las actualizaciones sobre tus pedidos, facturas y servicios.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {notifications.map((notification) => (
                <div key={notification.id} className={`flex items-start gap-4 p-4 border rounded-lg ${!notification.read ? 'bg-primary/5 border-primary/20' : 'bg-muted/50'}`}>
                    <div className={`mt-1 p-2 rounded-full ${!notification.read ? 'bg-primary/10 text-primary' : 'bg-muted-foreground/10 text-muted-foreground'}`}>
                        <notification.icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                        <p className={`font-semibold ${!notification.read ? 'text-primary' : ''}`}>{notification.title}</p>
                        <p className="text-sm text-muted-foreground">{notification.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">{notification.date}</p>
                    </div>
                    {!notification.read && (
                        <Button variant="ghost" size="sm" onClick={() => markAsRead(notification.id)}>Marcar como leído</Button>
                    )}
                </div>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
