
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Package, Truck, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const trackingHistory = [
    { status: "Entregado", date: "22 de Agosto, 2024", time: "14:30", icon: Home, isCurrent: true },
    { status: "En reparto", date: "22 de Agosto, 2024", time: "09:15", icon: Truck, isCurrent: false },
    { status: "En tránsito hacia tu ciudad", date: "21 de Agosto, 2024", time: "18:45", icon: Package, isCurrent: false },
    { status: "Pedido confirmado y preparado", date: "20 de Agosto, 2024", time: "11:00", icon: CheckCircle, isCurrent: false },
];

export default function SeguimientoPage() {
  return (
    <div className="flex-1 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Seguimiento de tu Pedido #SH-12345</CardTitle>
          <CardDescription>
            Enviado con <span className="font-bold text-primary">Correos Express</span>. Fecha estimada de entrega: Hoy, 22 de Agosto.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative pl-6">
            {/* Vertical line */}
            <div className="absolute left-10 top-0 bottom-0 w-0.5 bg-border"></div>

            {trackingHistory.map((item, index) => (
              <div key={index} className="relative mb-8">
                <div className={cn(
                    "absolute left-[-2px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full",
                    item.isCurrent ? "bg-primary text-primary-foreground ring-4 ring-background" : "bg-muted-foreground/30 text-muted-foreground"
                )}>
                  <item.icon className="h-5 w-5" />
                </div>
                <div className="ml-12">
                  <p className={cn("font-bold", item.isCurrent && "text-primary")}>{item.status}</p>
                  <p className="text-sm text-muted-foreground">{item.date} a las {item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
