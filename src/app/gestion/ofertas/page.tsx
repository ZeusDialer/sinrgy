
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, PlusCircle, Trash2, Edit } from "lucide-react";

const offerSchema = z.object({
  title: z.string().min(3, "El título debe tener al menos 3 caracteres."),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres."),
  imageUrl: z.string().url("Debe ser una URL de imagen válida.").optional().or(z.literal("")),
  ctaText: z.string().optional(),
});

type OfferFormValues = z.infer<typeof offerSchema>;

export type Offer = OfferFormValues & { id: string };

const initialOffers: Offer[] = [
    { id: "offer-1", title: "20% de Descuento en tu próxima factura de Luz", description: "Contrata nuestro servicio de mantenimiento y obtén un 20% de descuento directo en tu próxima factura de electricidad.", imageUrl: "https://picsum.photos/id/1015/600/400", ctaText: "Lo quiero" },
    { id: "offer-2", title: "Fibra de 1GB a precio de 600MB", description: "Aumenta tu velocidad de internet al máximo sin coste adicional durante los primeros 6 meses.", imageUrl: "https://picsum.photos/id/1016/600/400", ctaText: "Me interesa" },
];

export default function OfertasAdminPage() {
    const { toast } = useToast();
    const [offers, setOffers] = React.useState(initialOffers);
    const [editingOffer, setEditingOffer] = React.useState<Offer | null>(null);

    const form = useForm<OfferFormValues>({
        resolver: zodResolver(offerSchema),
        defaultValues: {
            title: "",
            description: "",
            imageUrl: "",
            ctaText: "Más Información"
        },
    });

    React.useEffect(() => {
        if (editingOffer) {
            form.reset(editingOffer);
        } else {
            form.reset({ title: "", description: "", imageUrl: "", ctaText: "Más Información" });
        }
    }, [editingOffer, form]);

    const onSubmit = (data: OfferFormValues) => {
        if (editingOffer) {
            setOffers(prev => prev.map(o => o.id === editingOffer.id ? { ...editingOffer, ...data } : o));
            toast({ title: "Oferta Actualizada" });
        } else {
            const newOffer: Offer = { id: `offer-${Date.now()}`, ...data };
            setOffers(prev => [newOffer, ...prev]);
            toast({ title: "Oferta Creada" });
        }
        setEditingOffer(null);
        form.reset();
    };

    const handleDelete = (id: string) => {
        setOffers(prev => prev.filter(o => o.id !== id));
        toast({ title: "Oferta Eliminada", variant: "destructive" });
    }

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <h1 className="text-3xl font-bold">Gestión de Ofertas para Clientes</h1>
            <p className="text-muted-foreground">Crea y gestiona ofertas puntuales que se mostrarán en el portal de tus clientes.</p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                     <Card>
                        <CardHeader>
                            <CardTitle>{editingOffer ? "Editar Oferta" : "Crear Nueva Oferta"}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                     <FormField control={form.control} name="title" render={({ field }) => ( <FormItem><FormLabel>Título de la Oferta</FormLabel><FormControl><Input placeholder="Ej: 20% Descuento en..." {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                     <FormField control={form.control} name="description" render={({ field }) => ( <FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea placeholder="Describe la oferta en detalle." {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                     <FormField control={form.control} name="imageUrl" render={({ field }) => ( <FormItem><FormLabel>URL de la Imagen (Opcional)</FormLabel><FormControl><Input placeholder="https://picsum.photos/..." {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                     <FormField control={form.control} name="ctaText" render={({ field }) => ( <FormItem><FormLabel>Texto del Botón (Opcional)</FormLabel><FormControl><Input placeholder="Lo quiero" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                                     <div className="flex justify-end gap-2 pt-2">
                                        {editingOffer && <Button type="button" variant="ghost" onClick={() => setEditingOffer(null)}>Cancelar Edición</Button>}
                                        <Button type="submit"><PlusCircle className="mr-2 h-4 w-4"/> {editingOffer ? "Actualizar Oferta" : "Crear Oferta"}</Button>
                                     </div>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                     <Card>
                        <CardHeader>
                            <CardTitle>Listado de Ofertas Activas</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {offers.map(offer => (
                                <div key={offer.id} className="flex items-start gap-4 p-4 border rounded-lg">
                                    {offer.imageUrl && <img src={offer.imageUrl} alt={offer.title} data-ai-hint="offer promo" className="w-24 h-24 object-cover rounded-md" />}
                                    <div className="flex-1">
                                        <h3 className="font-bold">{offer.title}</h3>
                                        <p className="text-sm text-muted-foreground">{offer.description}</p>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <Button size="sm" variant="outline" onClick={() => setEditingOffer(offer)}><Edit className="h-4 w-4"/></Button>
                                        <Button size="sm" variant="destructive" onClick={() => handleDelete(offer.id)}><Trash2 className="h-4 w-4"/></Button>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
