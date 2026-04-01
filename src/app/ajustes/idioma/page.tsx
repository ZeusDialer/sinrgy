
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/context/theme-provider";
import { type Locale } from "@/lib/translations";
import { Globe, Save } from "lucide-react";

const languageSchema = z.object({
  locale: z.string().min(1, "Debes seleccionar un idioma."),
});

type LanguageFormValues = z.infer<typeof languageSchema>;

export default function IdiomaSettingsPage() {
  const { toast } = useToast();
  const { locale, setLocale } = useTheme();

  const form = useForm<LanguageFormValues>({
    resolver: zodResolver(languageSchema),
    defaultValues: {
      locale: locale,
    },
  });
  
  React.useEffect(() => {
    form.reset({ locale: locale });
  }, [locale, form]);

  const onSubmit = (data: LanguageFormValues) => {
    setLocale(data.locale as Locale);
    toast({
      title: "Idioma Actualizado",
      description: "La configuración de idioma de la interfaz ha sido guardada.",
    });
  };

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
       <div>
            <h1 className="text-3xl font-bold">Idioma y Región</h1>
            <p className="text-muted-foreground">Selecciona el idioma en el que quieres ver la aplicación.</p>
       </div>
       <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Globe/>Idioma de la Interfaz</CardTitle>
                </CardHeader>
                <CardContent>
                    <FormField
                        control={form.control}
                        name="locale"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Selecciona tu idioma preferido</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger><SelectValue/></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="es">Español</SelectItem>
                                        <SelectItem value="en-US">English (US)</SelectItem>
                                        <SelectItem value="en-GB">English (UK)</SelectItem>
                                        <SelectItem value="pt-PT">Português (PT)</SelectItem>
                                        <SelectItem value="pt-BR">Português (BR)</SelectItem>
                                        <SelectItem value="it">Italiano</SelectItem>
                                        <SelectItem value="de">Deutsch</SelectItem>
                                        <SelectItem value="fr">Français</SelectItem>
                                        <SelectItem value="he">עברית (Hebrew)</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit">
                    <Save className="mr-2 h-4 w-4"/>
                    Guardar Preferencia
                </Button>
            </div>
        </form>
       </Form>
    </div>
  );
}
