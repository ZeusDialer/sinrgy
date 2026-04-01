
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Bot, Loader2, PlusCircle, Trash2 } from "lucide-react";
import { generateAdCreative } from "@/ai/flows/ad-creative-flow";
import { Card, CardContent } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import Image from "next/image";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Separator } from "./ui/separator";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";


export type AdCreative = {
  id: string;
  title: string;
  text: string;
  imageUrl?: string; // Ahora es opcional
  suggestedKeywords?: string[];
};

interface AdCreatorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaign: { id: string; name: string; platform: 'Google Ads' | 'Meta Ads'; creatives: AdCreative[] } | null;
  onCreativesChange: (campaignId: string, creatives: AdCreative[]) => void;
}

const adGenerationSchema = z.object({
    campaignObjective: z.string().min(10, "Describe el objetivo con más detalle."),
    targetAudience: z.string().min(10, "Describe la audiencia con más detalle."),
    keywords: z.string().min(3, "Introduce al menos una palabra clave."),
});

type AdGenerationFormValues = z.infer<typeof adGenerationSchema>;

export function AdCreatorDialog({ open, onOpenChange, campaign, onCreativesChange }: AdCreatorDialogProps) {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = React.useState(false);
    const [localCreatives, setLocalCreatives] = React.useState<AdCreative[]>([]);

    const form = useForm<AdGenerationFormValues>({
        resolver: zodResolver(adGenerationSchema),
        defaultValues: {
            campaignObjective: 'Generar leads cualificados para servicios de energía renovable.',
            targetAudience: 'Propietarios de viviendas unifamiliares preocupados por el medio ambiente y el ahorro.',
            keywords: 'placas solares, autoconsumo, ahorro factura luz, energía renovable',
        },
    });

    React.useEffect(() => {
        if (campaign) {
            setLocalCreatives(campaign.creatives);
        }
    }, [campaign]);

    const handleGenerateCreative = async (data: AdGenerationFormValues) => {
        if (!campaign) return;
        setIsLoading(true);
        try {
            const result = await generateAdCreative({
                campaignName: campaign.name,
                platform: campaign.platform,
                campaignObjective: data.campaignObjective,
                targetAudience: data.targetAudience,
                keywords: data.keywords.split(',').map(k => k.trim()),
            });
            const newCreative = { ...result, id: `creative-${Date.now()}` };
            setLocalCreatives(prev => [newCreative, ...prev]);
        } catch (error) {
            console.error("Failed to generate ad creative:", error);
            toast({ variant: 'destructive', title: 'Error de IA', description: 'No se pudo generar el nuevo anuncio.'});
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSaveChanges = () => {
        if (campaign) {
            onCreativesChange(campaign.id, localCreatives);
            toast({ title: 'Guardado', description: 'Los cambios en los creativos han sido guardados.'});
            onOpenChange(false);
        }
    }
    
    const handleDeleteCreative = (id: string) => {
        setLocalCreatives(prev => prev.filter(c => c.id !== id));
    }
    
    if (!campaign) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-6xl h-[90vh]">
                <DialogHeader>
                    <DialogTitle>Gestor de Creativos: {campaign.name} ({campaign.platform})</DialogTitle>
                    <DialogDescription>
                        Define el contexto y genera nuevas variantes de anuncios con IA para esta campaña.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4 h-full overflow-hidden">
                    {/* Columna de configuración y generación */}
                    <div className="space-y-4 flex flex-col">
                        <h3 className="text-lg font-semibold">Parámetros para la IA</h3>
                        <Form {...form}>
                            <form id="ad-gen-form" onSubmit={form.handleSubmit(handleGenerateCreative)} className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="campaignObjective"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Objetivo de la Campaña</FormLabel>
                                            <FormControl><Textarea rows={3} {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                 <FormField
                                    control={form.control}
                                    name="targetAudience"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Público Objetivo</FormLabel>
                                            <FormControl><Textarea rows={3} {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="keywords"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Palabras Clave Base (separadas por comas)</FormLabel>
                                            <FormControl><Input {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <Button type="submit" disabled={isLoading} className="w-full">
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                                    Generar Variante con IA
                                </Button>
                            </form>
                        </Form>
                         <Separator />
                         <p className="text-sm text-muted-foreground pt-4">Pulsa "Guardar Cambios" al finalizar para aplicar las nuevas creatividades a la campaña.</p>
                    </div>
                    {/* Columna de previsualización */}
                    <div className="space-y-4 flex flex-col h-full">
                         <h3 className="text-lg font-semibold">Creativos Generados ({localCreatives.length})</h3>
                        <ScrollArea className="flex-1 pr-4 -mr-4">
                            <div className="grid grid-cols-1 gap-4">
                                {localCreatives.map(creative => (
                                    <Card key={creative.id}>
                                        <CardContent className="p-3 relative flex gap-3 items-center">
                                            {creative.imageUrl && (
                                                <div className="w-32 h-32 relative flex-shrink-0">
                                                    <Image src={creative.imageUrl} alt={creative.title} fill className="rounded-md object-cover" data-ai-hint="advertisement creative" />
                                                </div>
                                            )}
                                            <div className="flex-1 space-y-1">
                                                <h4 className="font-semibold text-sm">{creative.title}</h4>
                                                <p className="text-xs text-muted-foreground">{creative.text}</p>
                                                {creative.suggestedKeywords && (
                                                    <div className="pt-2">
                                                        <p className="text-xs font-semibold">Keywords/Intereses Sugeridos:</p>
                                                        <div className="flex flex-wrap gap-1 mt-1">
                                                            {creative.suggestedKeywords.map((kw, i) => <Badge key={i} variant="outline">{kw}</Badge>)}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="absolute top-1 right-1">
                                                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDeleteCreative(creative.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                                {localCreatives.length === 0 && !isLoading && (
                                    <div className="text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg h-full flex items-center justify-center">
                                        <p>Los creativos generados aparecerán aquí.</p>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                    <Button onClick={handleSaveChanges}>Guardar Cambios</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

    