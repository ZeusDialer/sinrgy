
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/context/theme-provider";
import { Palette, UploadCloud, Building, Save, RotateCcw, Type, ChevronDown, ShieldAlert, DraftingCompass, Sparkles, Loader2, Image as ImageIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useAuth } from "@/context/auth-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { extractBrandFromImage } from "@/ai/flows/brand-extractor-flow";
import type { BrandColorsOutput } from "@/ai/schemas/brand-schemas";


// --- Helper Functions for Color Conversion ---
function hexToHsl(hex: string): string {
    if (!hex || hex.length !== 7) return ""; // Basic validation
    let r = 0, g = 0, b = 0;
    r = parseInt(hex.substring(1, 3), 16);
    g = parseInt(hex.substring(3, 5), 16);
    b = parseInt(hex.substring(5, 7), 16);
    
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    
    h = Math.round(h * 360);
    s = Math.round(s * 100);
    l = Math.round(l * 100);

    return `${h} ${s}% ${l}%`;
}

function hslToHex(hsl: string): string {
    if (!hsl) return "#000000"; // Fallback for invalid input
    const [h, s, l] = hsl.match(/\d+/g)!.map(Number);
    const s_norm = s / 100;
    const l_norm = l / 100;
    
    const c = (1 - Math.abs(2 * l_norm - 1)) * s_norm;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l_norm - c / 2;
    let r = 0, g = 0, b = 0;

    if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
    else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
    else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
    else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
    else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
    else if (h >= 300 && h < 360) { r = c; g = 0; b = x; }
    
    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);

    const toHex = (c: number) => c.toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}


// Esquema de validación con Zod
const appearanceSchema = z.object({
  appName: z.string().min(1, "El nombre de la app es requerido."),
  logoUrl: z.string().url("Debe ser una URL válida.").optional().or(z.literal("")),
  font: z.string().min(1, "Debes seleccionar una fuente."),
  lightTheme: z.object({
    primary: z.string(),
    background: z.string(),
    accent: z.string(),
    buttonGradientStart: z.string(),
    buttonGradientEnd: z.string(),
  }),
  darkTheme: z.object({
    primary: z.string(),
    background: z.string(),
    accent: z.string(),
    buttonGradientStart: z.string(),
    buttonGradientEnd: z.string(),
  }),
});

type AppearanceFormValues = z.infer<typeof appearanceSchema>;

// Componente de selector de color
const ColorPicker = ({ label, field }: { label: string, field: any }) => {
    const hexValue = hslToHex(field.value);
    
    const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newHex = e.target.value;
        const newHsl = hexToHsl(newHex);
        field.onChange(newHsl);
    }
    
    return (
        <FormItem>
            <FormLabel>{label}</FormLabel>
            <FormControl>
                <div className="flex items-center gap-2 border rounded-md p-2">
                    <div className="h-8 w-8 rounded-md border" style={{ backgroundColor: hexValue }}></div>
                    <Input type="color" value={hexValue} onChange={handleColorChange} className="w-12 h-10 p-1 border-none cursor-pointer"/>
                    <Input className="font-mono text-sm" value={hexValue.toUpperCase()} onChange={handleColorChange} />
                </div>
            </FormControl>
        </FormItem>
    );
};

export default function PersonalizarMarcaPage() {
  const { toast } = useToast();
  const { setCustomColors, customColors, resetToDefaultTheme, font, setFont } = useTheme();
  const { currentRole } = useAuth();
  const isMaster = currentRole === 'Master';
  const [isExtracting, setIsExtracting] = React.useState(false);
  const [uploadedImage, setUploadedImage] = React.useState<string | null>(null);

  const form = useForm<AppearanceFormValues>({
    resolver: zodResolver(appearanceSchema),
    defaultValues: {
      appName: "Synergy Sales Hub",
      logoUrl: "",
      font: font,
      lightTheme: customColors.light,
      darkTheme: customColors.dark,
    },
  });

  React.useEffect(() => {
    form.reset({
      ...form.getValues(),
      font: font,
      lightTheme: customColors.light,
      darkTheme: customColors.dark,
    })
  }, [customColors, font, form]);

  const onSubmit = (data: AppearanceFormValues) => {
    setCustomColors({ light: data.lightTheme, dark: data.darkTheme });
    setFont(data.font);
    toast({
      title: "Apariencia Actualizada",
      description: "La configuración visual de la aplicación ha sido actualizada.",
    });
  };

  const handleResetTheme = () => {
    resetToDefaultTheme();
    toast({
        title: "Tema Restaurado",
        description: "La configuración de la aplicación ha vuelto a su estado original.",
    });
  }

  const handleImageExtraction = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    toast({ title: "Analizando imagen...", description: "La IA está extrayendo los colores de tu marca." });

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
        try {
            const dataUri = reader.result as string;
            setUploadedImage(dataUri); // Show the uploaded image as reference
            const result: BrandColorsOutput = await extractBrandFromImage({ documentImageUri: dataUri });

            if(result.light) {
                 form.setValue('lightTheme.primary', result.light.primary);
                 form.setValue('lightTheme.background', result.light.background);
                 form.setValue('lightTheme.accent', result.light.accent);
                 form.setValue('lightTheme.buttonGradientStart', result.light.buttonGradientStart);
                 form.setValue('lightTheme.buttonGradientEnd', result.light.buttonGradientEnd);
            }
            if(result.dark) {
                 form.setValue('darkTheme.primary', result.dark.primary);
                 form.setValue('darkTheme.background', result.dark.background);
                 form.setValue('darkTheme.accent', result.dark.accent);
                 form.setValue('darkTheme.buttonGradientStart', result.dark.buttonGradientStart);
                 form.setValue('darkTheme.buttonGradientEnd', result.dark.buttonGradientEnd);
            }
            
            toast({ title: "¡Colores Extraídos!", description: "Se ha aplicado la paleta de colores de tu imagen." });

        } catch (error) {
            toast({ variant: 'destructive', title: "Error de IA", description: "No se pudieron extraer los colores de la imagen." });
        } finally {
            setIsExtracting(false);
        }
    };
  };
  
  if (!isMaster) {
      return (
        <div className="flex-1 space-y-6 p-4 md:p-8">
            <Alert variant="destructive">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>Acceso Denegado</AlertTitle>
            <AlertDescription>
                No tienes permisos para modificar la apariencia global de la aplicación.
            </AlertDescription>
            </Alert>
        </div>
      );
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8">
       <div>
            <h1 className="text-3xl font-bold">Personalización de Marca</h1>
            <p className="text-muted-foreground">Adapta la apariencia de la aplicación a tu identidad corporativa.</p>
       </div>
       <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Sparkles className="text-primary"/> Asistente de Diseño IA</CardTitle>
                    <CardDescription>Sube una factura, logo o documento de tu empresa. La IA extraerá los colores y te mostrará la imagen como referencia para que configures tu marca fácilmente.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                     <div>
                        <Label htmlFor="brand-extractor-upload" className="flex-1">
                            <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg text-center cursor-pointer hover:border-primary">
                                {isExtracting ? <Loader2 className="h-10 w-10 mx-auto mb-2 animate-spin"/> : <UploadCloud className="h-10 w-10 mx-auto mb-2 text-muted-foreground"/>}
                                <span className="font-semibold">Subir documento para analizar</span>
                                <p className="text-xs text-muted-foreground mt-1">Sube una factura o membrete</p>
                            </div>
                        </Label>
                        <Input id="brand-extractor-upload" type="file" className="hidden" accept="image/*" onChange={handleImageExtraction} />
                    </div>
                    <div>
                        <Label>Referencia Visual</Label>
                         <div className="mt-2 flex items-center justify-center p-2 border-2 border-dashed rounded-lg h-48 bg-muted/30">
                            {uploadedImage ? (
                                <img src={uploadedImage} alt="Documento subido" data-ai-hint="invoice letterhead" className="max-h-full max-w-full object-contain" />
                            ) : (
                                <p className="text-sm text-muted-foreground">Aquí aparecerá tu documento.</p>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Building /> Marca y Logotipo</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <FormField control={form.control} name="appName" render={({ field }) => ( <FormItem><FormLabel>Nombre de la Aplicación</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Type /> Tipografía</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <FormField control={form.control} name="font" render={({ field }) => (
                                <FormItem>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="font-inter">Inter (Default)</SelectItem>
                                            <SelectItem value="font-poppins">Poppins</SelectItem>
                                            <SelectItem value="font-lato">Lato</SelectItem>
                                            <SelectItem value="font-roboto">Roboto</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            )}/>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Palette /> Paleta de Colores de la App</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                            <div className="space-y-4">
                                <h3 className="font-semibold text-lg text-center">Modo Claro</h3>
                                <FormField control={form.control} name="lightTheme.primary" render={({ field }) => <ColorPicker label="Primario (Acentos, Links...)" field={field} />} />
                                <Separator />
                                <p className="text-sm font-semibold text-muted-foreground">Gradiente de Botones</p>
                                <FormField control={form.control} name="lightTheme.buttonGradientStart" render={({ field }) => <ColorPicker label="Inicio del Gradiente (Botón)" field={field} />} />
                                <FormField control={form.control} name="lightTheme.buttonGradientEnd" render={({ field }) => <ColorPicker label="Fin del Gradiente (Botón)" field={field} />} />
                                <Separator />
                                <FormField control={form.control} name="lightTheme.background" render={({ field }) => <ColorPicker label="Fondo Principal" field={field} />} />
                                <FormField control={form.control} name="lightTheme.accent" render={({ field }) => <ColorPicker label="Acento (Fondos secundarios)" field={field} />} />
                            </div>
                            <div className="space-y-4">
                                <h3 className="font-semibold text-lg text-center">Modo Oscuro</h3>
                                <FormField control={form.control} name="darkTheme.primary" render={({ field }) => <ColorPicker label="Primario (Acentos, Links...)" field={field} />} />
                                <Separator />
                                <p className="text-sm font-semibold text-muted-foreground">Gradiente de Botones</p>
                                <FormField control={form.control} name="darkTheme.buttonGradientStart" render={({ field }) => <ColorPicker label="Inicio del Gradiente (Botón)" field={field} />} />
                                <FormField control={form.control} name="darkTheme.buttonGradientEnd" render={({ field }) => <ColorPicker label="Fin del Gradiente (Botón)" field={field} />} />
                                <Separator />
                                <FormField control={form.control} name="darkTheme.background" render={({ field }) => <ColorPicker label="Fondo Principal" field={field} />} />
                                <FormField control={form.control} name="darkTheme.accent" render={({ field }) => <ColorPicker label="Acento (Fondos secundarios)" field={field} />} />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={handleResetTheme}>
                    <RotateCcw className="mr-2 h-4 w-4"/>
                    Restaurar por Defecto
                </Button>
                <Button type="submit">
                    <Save className="mr-2 h-4 w-4"/>
                    Guardar Apariencia
                </Button>
            </div>
        </form>
       </Form>
    </div>
  );
}
