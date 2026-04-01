
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Send, Briefcase, CheckCircle, BrainCircuit } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// Mock data, in a real app this would be fetched
const formTemplate = {
    title: "Oferta de Empleo: Agente de Ventas Energéticas",
    description: "Buscamos personas con gran capacidad de comunicación y orientación a resultados para unirse a nuestro equipo de ventas de energía. Rellena el formulario para inscribirte.",
    questions: [
        { id: "q1", type: "text", label: "Nombre Completo", required: true },
        { id: "q2", type: "email", label: "Email de Contacto", required: true },
        { id: "q3", type: "tel", label: "Teléfono", required: true },
        { id: "q4", type: "text", label: "¿Tienes experiencia previa en ventas? (Sí/No)", required: true },
        { id: "q5", type: "textarea", label: "Si la respuesta es sí, describe brevemente tu experiencia.", required: false },
        { id: "q6", type: "radio", label: "¿Cuál es tu disponibilidad?", options: ["Jornada Completa", "Media Jornada", "Fines de Semana"], required: true },
    ],
    tests: [
        { id: "test-spt", name: "Test Psicotécnico de Ventas (SPT)", description: "Este test evaluará tus aptitudes comerciales." },
    ]
};


export default function ApplicationPage() {
    const { toast } = useToast();
    const [isSubmitted, setIsSubmitted] = React.useState(false);
    
    // Dynamically generate Zod schema from template
    const applicationSchema = React.useMemo(() => {
        const shape: Record<string, z.ZodTypeAny> = {};
        formTemplate.questions.forEach(q => {
            let validator: z.ZodString;
            if (q.required) {
                validator = z.string().min(1, `El campo "${q.label}" es requerido.`);
            } else {
                validator = z.string().optional();
            }

            if(q.type === 'email') {
                validator = validator.email("Por favor, introduce un email válido.");
            }
            if(q.type === 'tel') {
                validator = validator.min(9, "El teléfono debe tener al menos 9 caracteres.");
            }
            shape[q.id] = validator;
        });
        return z.object(shape);
    }, []);

    type ApplicationFormValues = z.infer<typeof applicationSchema>;

    const form = useForm<ApplicationFormValues>({
        resolver: zodResolver(applicationSchema),
        defaultValues: {},
    });

    const onSubmit = (data: ApplicationFormValues) => {
        console.log("Application submitted:", data);
        setIsSubmitted(true);
        toast({
            title: "Inscripción Recibida",
            description: "Gracias por tu interés. Hemos recibido tus datos correctamente.",
        });
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
            <div className="flex items-center gap-4 mb-8 text-2xl font-bold text-primary">
                <Briefcase className="h-8 w-8" />
                <h1>Synergy Sales Hub</h1>
            </div>
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle>{formTemplate.title}</CardTitle>
                    <CardDescription>
                        {formTemplate.description}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isSubmitted ? (
                        <div className="flex flex-col items-center justify-center text-center p-8">
                            <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
                            <h3 className="text-xl font-semibold">¡Inscripción Enviada!</h3>
                            <p className="text-muted-foreground mt-2">
                                Gracias por tu interés. El equipo de Recursos Humanos revisará tu perfil y se pondrá en contacto contigo pronto.
                            </p>
                        </div>
                    ) : (
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                {formTemplate.questions.map(q => (
                                     <FormField
                                        key={q.id}
                                        control={form.control}
                                        name={q.id as any}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{q.label} {q.required && <span className="text-destructive">*</span>}</FormLabel>
                                                <FormControl>
                                                    {q.type === 'textarea' ? (
                                                        <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" {...field} />
                                                    ) : q.type === 'radio' ? (
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                                            {(q.options || []).map(opt => (
                                                                <FormItem key={opt} className="flex items-center space-x-3 space-y-0">
                                                                    <FormControl><RadioGroupItem value={opt} /></FormControl>
                                                                    <FormLabel className="font-normal">{opt}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    ) : (
                                                        <Input type={q.type} {...field} />
                                                    )}
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                ))}

                                {formTemplate.tests.length > 0 && (
                                    <div className="space-y-4 pt-4 border-t">
                                        <h3 className="text-md font-medium flex items-center gap-2"><BrainCircuit className="h-5 w-5"/>Pruebas de Aptitud</h3>
                                        {formTemplate.tests.map(test => (
                                            <Card key={test.id} className="bg-muted/50 p-4">
                                                <p className="font-semibold">{test.name}</p>
                                                <p className="text-sm text-muted-foreground">{test.description}</p>
                                                <Button variant="outline" size="sm" className="mt-2" onClick={() => alert('Iniciando test...')}>
                                                    Realizar Test
                                                </Button>
                                            </Card>
                                        ))}
                                    </div>
                                )}


                                <Button type="submit" className="w-full mt-6">
                                    <Send className="mr-2 h-4 w-4" />
                                    Enviar Postulación
                                </Button>
                            </form>
                        </Form>
                    )}
                </CardContent>
            </Card>
        </main>
    );
}
