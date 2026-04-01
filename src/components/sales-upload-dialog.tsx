
"use client";

import { useState } from "react";
import * as XLSX from 'xlsx';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, File, ArrowRight } from "lucide-react";
import { Separator } from "./ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { AlertTriangle } from "lucide-react";

interface SalesUploadDialogProps {
  children?: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const essentialAppFields = [
    "ID Contrato", "Fecha de Venta", "ID Comercial", "Nombre Cliente"
];

type FieldMapping = {
    [key: string]: {
        type: 'excel' | 'ignore';
        value: string | null;
    }
};

export function SalesUploadDialog({ children, open, onOpenChange }: SalesUploadDialogProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [fileName, setFileName] = useState<string | null>(null);
  const [excelHeaders, setExcelHeaders] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<FieldMapping>({});

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
       const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const data = event.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const json: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          const headers = json[0];
          
          if (!headers || headers.length === 0) {
            toast({ variant: 'destructive', title: 'Error en el fichero', description: 'No se encontraron cabeceras en el archivo.'});
            return;
          }

          setExcelHeaders(headers.map(String));
          const initialMapping: FieldMapping = {};
          essentialAppFields.forEach(field => {
              initialMapping[field] = { type: 'ignore', value: null };
          });
          setFieldMapping(initialMapping);
          setStep(2);
        } catch (error) {
          console.error("Error parsing file:", error);
          toast({ variant: 'destructive', title: 'Error de Fichero', description: 'No se pudo procesar el archivo. Asegúrate de que el formato es correcto.'});
          handleReset();
        }
      };

      reader.onerror = () => {
          toast({ variant: 'destructive', title: 'Error de Lectura', description: 'No se pudo leer el archivo.'});
          handleReset();
      }

      reader.readAsBinaryString(file);
    }
  };

  const handleMappingChange = (appField: string, selectedValue: string) => {
    if (selectedValue === '__IGNORE__') {
        setFieldMapping(prev => ({ ...prev, [appField]: { type: 'ignore', value: null }}));
    } else {
        setFieldMapping(prev => ({ ...prev, [appField]: { type: 'excel', value: selectedValue }}));
    }
  }

  const handleReset = () => {
    setStep(1);
    setFileName(null);
    setExcelHeaders([]);
    setFieldMapping({});
    onOpenChange(false);
  }

  const handleImport = () => {
    console.log("Final Mapping:", fieldMapping);
    toast({
        title: "Importación Iniciada",
        description: "Las ventas se están procesando con el mapeo definido."
    });
    handleReset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Carga Masiva de Ventas/Clientes</DialogTitle>
          <DialogDescription>
            {step === 1 ? "Sube tu archivo de Excel para importar nuevas ventas o clientes." : "Asocia las columnas de tu fichero con los campos esenciales de la aplicación."}
          </DialogDescription>
        </DialogHeader>
        
        {step === 1 && (
            <div className="py-8">
                <label htmlFor="file-upload" className="flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-lg text-center cursor-pointer hover:border-primary">
                    <UploadCloud className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Arrastra y suelta tu fichero aquí</h3>
                    <p className="text-sm text-muted-foreground mb-4">o si lo prefieres, haz clic para seleccionar</p>
                    <span className="text-xs text-muted-foreground mt-4">
                        Solo se admiten archivos .xlsx o .csv de hasta 10MB.
                    </span>
                </label>
                <Input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept=".xlsx, .csv" />
            </div>
        )}

        {step === 2 && (
            <div className="space-y-6">
                <div className="flex items-center gap-4 p-3 rounded-md bg-muted">
                    <File className="h-6 w-6 text-primary" />
                    <div>
                        <p className="font-semibold">{fileName}</p>
                        <p className="text-sm text-muted-foreground">{excelHeaders.length} columnas detectadas.</p>
                    </div>
                </div>
                <Separator />
                <h4 className="text-md font-semibold">Mapeo de Campos Esenciales</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 max-h-[40vh] overflow-y-auto pr-4">
                    {essentialAppFields.map((field) => (
                        <div key={field} className="grid grid-cols-2 gap-2 items-center">
                            <Label htmlFor={`field-${field}`} className='font-bold'>
                                {field}
                                <span className="text-destructive ml-1">*</span>
                            </Label>
                            <div className="flex gap-2">
                                <Select onValueChange={(value) => handleMappingChange(field, value)}>
                                    <SelectTrigger id={`field-${field}`}>
                                        <SelectValue placeholder="Seleccionar columna..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__IGNORE__">-- Ignorar --</SelectItem>
                                        <Separator />
                                        {excelHeaders.map(header => (
                                            <SelectItem key={header} value={header}>{header}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    ))}
                </div>
                 <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Importación de Campos Adicionales</AlertTitle>
                    <AlertDescription>
                        Todas las columnas de tu fichero que no se mapeen aquí serán importadas automáticamente como <strong>datos personalizados</strong> de la venta/cliente.
                    </AlertDescription>
                </Alert>
                <DialogFooter className="pt-4">
                    <Button type="button" variant="ghost" onClick={handleReset}>
                        Cancelar
                    </Button>
                    <Button type="button" onClick={handleImport}>
                        <ArrowRight className="mr-2 h-4 w-4" />
                        Confirmar e Importar
                    </Button>
                </DialogFooter>
            </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
