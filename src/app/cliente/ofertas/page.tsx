
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { type Offer } from "@/app/gestion/ofertas/page"; // Assuming type export from admin page
import { useAuth } from "@/context/auth-context";

const mockOffers: Offer[] = [
    { id: "offer-1", title: "20% de Descuento en tu próxima factura de Luz", description: "Contrata nuestro servicio de mantenimiento y obtén un 20% de descuento directo en tu próxima factura de electricidad.", imageUrl: "https://picsum.photos/id/1015/600/400", ctaText: "Lo quiero" },
    { id: "offer-2", title: "Fibra de 1GB a precio de 600MB", description: "Aumenta tu velocidad de internet al máximo sin coste adicional durante los primeros 6 meses.", imageUrl: "https://picsum.photos/id/1016/600/400", ctaText: "Me interesa" },
];

export default function ClienteOfertasPage() {
    const { toast } = useToast();
    const { user } = useAuth();

    const handleCtaClick = (offer: Offer) => {
        toast({
            title: "Interés Registrado",
            description: `Hemos notificado a tu comercial sobre tu interés en la oferta: "${offer.title}". Se pondrá en contacto contigo pronto.`
        });
        // In a real app, this would create a task for the commercial
    };

    return (
        <div className="flex-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Ofertas Especiales para Ti</CardTitle>
                    <CardDescription>
                        Por ser cliente de {user?.name || "Synergy Sales Hub"}, tenemos estas ofertas exclusivas para ti.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {mockOffers.map((offer) => (
                        <Card key={offer.id} className="flex flex-col">
                            {offer.imageUrl && (
                                <img src={offer.imageUrl} alt={offer.title} data-ai-hint="special offer" className="w-full h-48 object-cover rounded-t-lg" />
                            )}
                            <div className="p-6 flex flex-col flex-grow">
                                <h3 className="text-lg font-bold mb-2">{offer.title}</h3>
                                <p className="text-sm text-muted-foreground flex-grow">{offer.description}</p>
                                <Button className="w-full mt-4" onClick={() => handleCtaClick(offer)}>
                                    <Sparkles className="mr-2 h-4 w-4" />
                                    {offer.ctaText || "Más Información"}
                                </Button>
                            </div>
                        </Card>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}
