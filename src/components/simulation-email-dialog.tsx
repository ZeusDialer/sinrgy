
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";
import { MultiSelectCombobox, type Option } from "@/components/ui/multi-select-combobox";

const users: Option[] = [
    { value: "juan.perez@synergy.com", label: "Juan Pérez (Comercial)" },
    { value: "ana.lopez@synergy.com", label: "Ana López (Comercial)" },
    { value: "carlos.garcia@externo.com", label: "Carlos García (Externo)" },
    { value: "contabilidad@synergy.com", label: "Equipo de Contabilidad" },
    { value: "soporte@synergy.com", label: "Soporte Técnico" },
];

export interface SimulationEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSubject?: string;
  initialBody?: string;
}

export function SimulationEmailDialog({ open, onOpenChange, initialSubject, initialBody }: SimulationEmailDialogProps) {
    const { toast } = useToast();

    const [to, setTo] = React.useState<string[]>([]);
    const [subject, setSubject] = React.useState('');
    const [body, setBody] = React.useState('');

    React.useEffect(() => {
        if (open) {
            setSubject(initialSubject || "");
            setBody(initialBody || "");
            setTo([]);
        }
    }, [open, initialSubject, initialBody]);


    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        console.log({
            to,
            subject,
            message: body,
        });
        toast({
            title: "Email de Simulación Enviado",
            description: "Tu mensaje ha sido enviado correctamente.",
        });
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Enviar Simulación por Email</DialogTitle>
                    <DialogDescription>
                        Revisa el mensaje y añade los destinatarios para enviar la simulación.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSendMessage} className="space-y-4 py-4">
                    <div className="grid grid-cols-[auto_1fr] items-center gap-x-4">
                        <Label htmlFor="to-input" className="text-sm text-muted-foreground">Para:</Label>
                        <MultiSelectCombobox
                            options={users}
                            selected={to}
                            onChange={setTo}
                            placeholder="Añade un email o selecciona un usuario..."
                            className="w-full"
                        />
                    </div>
                    
                    <div className="border-t pt-4">
                        <Label htmlFor="subject" className="sr-only">Asunto</Label>
                        <Input
                            id="subject"
                            name="subject"
                            placeholder="Asunto"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="border-none shadow-none focus-visible:ring-0 text-base"
                        />
                    </div>

                    <div className="border-t pt-4">
                        <Label htmlFor="message" className="sr-only">Mensaje</Label>
                        <div
                            dangerouslySetInnerHTML={{ __html: body }}
                            className="min-h-[350px] w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit">
                            <Send className="mr-2 h-4 w-4" />
                            Enviar Email
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
