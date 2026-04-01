
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DollarSign, TestTube2, KeyRound, Server } from "lucide-react";
import { useAuth } from "@/context/auth-context";

const vossSettingsSchema = z.object({
  apiUrl: z.string().url("Debe ser una URL válida."),
  apiUser: z.string().min(1, "El usuario es requerido."),
  apiPassword: z.string().optional(),
});

type VossSettingsValues = z.infer<typeof vossSettingsSchema>;

const initialSettings = {
  apiUrl: "https://voss3000.example.com/api",
  apiUser: "api_user",
  apiPassword: "voss_api_password",
};

export default function VossSettingsPage() {
    const { toast } = useToast();
    const { currentRole } = useAuth();
    const isMaster = currentRole === 'Master';

    const form = useForm<VossSettingsValues>({
        resolver: zodResolver(vossSettingsSchema),
        defaultValues: initialSettings,
    });
    
    const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);

    const onTestConnection = (data: VossSettingsValues) => {
        console.log("Testing connection with:", data);
        toast({
            title: "Probando Conexión...",
            description: "Enviando una petición de prueba a la API de Voss 3000.",
        });
        setTimeout(() => {
            toast({
                title: "Conexión Exitosa",
                description: "La API de Voss 3000 ha respondido correctamente."
            });
        }, 1500);
    };

    const onSubmit = (data: VossSettingsValues) => {
        console.log("Saving Voss 3000 settings:", data);
        toast({
            title: "Configuración Guardada",
            description: "Los ajustes de la API de Voss 3000 han sido actualizados.",
        });
    };

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <h1 className="text-3xl font-bold">Ajustes de Voss 3000</h1>
            <p className="text-muted-foreground">
                Configura la conexión con la API de tu sistema de control de gasto y tarificación.
            </p>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><DollarSign /> Conexión API Voss 3000</CardTitle>
                             <CardDescription>
                                Introduce las credenciales para que la aplicación pueda comunicarse con Voss.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <FormField
                                control={form.control}
                                name="apiUrl"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="flex items-center gap-2"><Server /> URL del Endpoint</FormLabel>
                                    <FormControl>
                                    <Input {...field} placeholder="https://voss3000.example.com/api" disabled={!isMaster} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField control={form.control} name="apiUser" render={({ field }) => ( <FormItem><FormLabel>Usuario API</FormLabel><FormControl><Input {...field} disabled={!isMaster} /></FormControl><FormMessage /></FormItem> )}/>
                                <FormField control={form.control} name="apiPassword" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="flex items-center gap-2"><KeyRound /> Contraseña API</FormLabel>
                                        <div className="relative">
                                            <FormControl>
                                                <Input type={isPasswordVisible ? "text" : "password"} {...field} disabled={!isMaster} />
                                            </FormControl>
                                             <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-1 h-7" onClick={() => setIsPasswordVisible(!isPasswordVisible)}>
                                                {isPasswordVisible ? 'Ocultar' : 'Mostrar'}
                                            </Button>
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                        </CardContent>
                    </Card>

                    {isMaster && ( 
                        <div className="flex justify-end gap-2">
                             <Button type="button" variant="outline" onClick={form.handleSubmit(onTestConnection)}>
                                <TestTube2 className="mr-2 h-4 w-4" />
                                Probar Conexión
                             </Button>
                            <Button type="submit">Guardar Configuración</Button>
                        </div>
                     )}
                </form>
            </Form>
        </div>
    );
}
