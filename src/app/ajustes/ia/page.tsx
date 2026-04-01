
"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { BrainCircuit, Bot, KeyRound, Sparkles, Image as ImageIcon, DollarSign } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const providerConfigSchema = z.object({
  service: z.string(),
  provider: z.enum(["synergy", "openai", "google"]),
  apiKey: z.string().optional(),
});

const aiSettingsSchema = z.object({
  providers: z.array(providerConfigSchema),
  enableSynergyBilling: z.boolean().default(false),
  synergyTokenBalance: z.number().optional(),
});

type AISettingsFormValues = z.infer<typeof aiSettingsSchema>;

const serviceOptions = [
  { value: "text_analysis", label: "Análisis de Texto e Informes", icon: BrainCircuit },
  { value: "image_generation", label: "Generación de Imágenes", icon: ImageIcon },
];

export default function AISettingsPage() {
    const { toast } = useToast();
    const form = useForm<AISettingsFormValues>({
        resolver: zodResolver(aiSettingsSchema),
        defaultValues: {
            providers: [
                { service: "text_analysis", provider: "synergy", apiKey: "" },
                { service: "image_generation", provider: "synergy", apiKey: "" },
            ],
            enableSynergyBilling: true,
            synergyTokenBalance: 50000,
        },
    });

    const { fields } = useFieldArray({
        control: form.control,
        name: "providers"
    });

    const watchedProviders = form.watch("providers");

    const onSubmit = (data: AISettingsFormValues) => {
        console.log("Saving AI settings:", data);
        toast({
            title: "Configuración de IA Guardada",
            description: "Los proveedores de inteligencia artificial han sido actualizados.",
        });
    };

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <h1 className="text-3xl font-bold">Configuración de Inteligencia Artificial</h1>
            <p className="text-muted-foreground">
                Selecciona qué motores de IA quieres usar para las diferentes funcionalidades de la aplicación.
            </p>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Selección de Proveedores de IA</CardTitle>
                            <CardDescription>Elige el proveedor para cada tipo de servicio de IA.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {fields.map((item, index) => {
                                const serviceInfo = serviceOptions.find(s => s.value === item.service);
                                const Icon = serviceInfo?.icon || Bot;
                                return (
                                    <div key={item.id} className="p-4 border rounded-lg space-y-4">
                                        <h3 className="font-semibold flex items-center gap-2">
                                            <Icon className="h-5 w-5 text-primary" />
                                            {serviceInfo?.label}
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                                            <FormField
                                                control={form.control}
                                                name={`providers.${index}.provider`}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Proveedor</FormLabel>
                                                        <Select onValueChange={field.onChange} value={field.value}>
                                                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                                            <SelectContent>
                                                                <SelectItem value="synergy">Synergy AI (Recomendado)</SelectItem>
                                                                <SelectItem value="openai">OpenAI (ChatGPT)</SelectItem>
                                                                <SelectItem value="google">Google AI (Gemini)</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </FormItem>
                                                )}
                                            />
                                            {watchedProviders[index]?.provider !== 'synergy' && (
                                                <FormField
                                                    control={form.control}
                                                    name={`providers.${index}.apiKey`}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel className="flex items-center gap-2"><KeyRound className="h-4 w-4"/>API Key de {watchedProviders[index]?.provider}</FormLabel>
                                                            <FormControl><Input type="password" placeholder="Introduce tu clave API" {...field} /></FormControl>
                                                        </FormItem>
                                                    )}
                                                />
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Facturación y Consumo de Tokens</CardTitle>
                            <CardDescription>Gestiona el consumo de tokens al usar el servicio Synergy AI.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <FormField
                                control={form.control}
                                name="enableSynergyBilling"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                        <div className="space-y-0.5">
                                            <FormLabel className="text-base">Activar Facturación Synergy AI</FormLabel>
                                            <FormDescription>
                                                Usa nuestro sistema de tokens para unificar el coste de los servicios de IA.
                                            </FormDescription>
                                        </div>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            {form.watch("enableSynergyBilling") && (
                                <div className="p-4 border rounded-lg flex items-center justify-between">
                                    <div className="space-y-1">
                                        <p className="font-semibold">Saldo de Tokens Synergy</p>
                                        <p className="text-2xl font-bold flex items-center gap-1"><Sparkles className="h-5 w-5 text-yellow-400"/> {form.watch("synergyTokenBalance")?.toLocaleString('es-ES')}</p>
                                    </div>
                                    <Button type="button"><DollarSign className="mr-2 h-4 w-4"/> Comprar más Tokens</Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <div className="flex justify-end">
                        <Button type="submit">Guardar Configuración de IA</Button>
                    </div>
                </form>
            </Form>
        </div>
    );
}
