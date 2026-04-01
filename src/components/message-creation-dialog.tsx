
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Send, Bot, MessageSquare, Phone } from "lucide-react";
import { MultiSelectCombobox, type Option } from "@/components/ui/multi-select-combobox";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";

const users: Option[] = [
    { value: "juan.perez@synergy.com", label: "Juan Pérez (Comercial)" },
    { value: "ana.lopez@synergy.com", label: "Ana López (Comercial)" },
    { value: "carlos.garcia@externo.com", label: "Carlos García (Externo)" },
    { value: "contabilidad@synergy.com", label: "Equipo de Contabilidad" },
    { value: "soporte@synergy.com", label: "Soporte Técnico" },
];

export interface MessageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTo?: string[];
  initialSubject?: string;
  initialBody?: string;
}

export function MessageCreationDialog({ open, onOpenChange, initialTo, initialSubject, initialBody }: MessageDialogProps) {
    const { toast } = useToast();

    const [to, setTo] = React.useState<string[]>([]);
    const [cc, setCc] = React.useState<string[]>([]);
    const [bcc, setBcc] = React.useState<string[]>([]);
    const [subject, setSubject] = React.useState('');
    const [body, setBody] = React.useState('');
    const [showCc, setShowCc] = React.useState(false);
    const [showBcc, setShowBcc] = React.useState(false);
    const [channel, setChannel] = React.useState<'internal' | 'whatsapp'>('internal');

    React.useEffect(() => {
        if (open) {
            setTo(initialTo || []);
            setSubject(initialSubject || "");
            setBody(initialBody || "");
            setShowCc(false);
            setShowBcc(false);
            setChannel('internal');
        }
    }, [open, initialTo, initialSubject, initialBody]);


    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        
        // --- Lógica de envío ---
        console.log({
            channel,
            to,
            cc,
            bcc,
            subject,
            message: body,
        });

        toast({
            title: `Mensaje enviado por ${channel === 'whatsapp' ? 'WhatsApp' : 'Mensajería Interna'}`,
            description: "Tu mensaje ha sido enviado correctamente.",
        });
        
        // --- SIMULACIÓN DE AUTOMATIZACIÓN DE TAREAS ---
        const keywords = ["revisar", "tarea", "gestionar", "solucionar", "hacer", "preparar", "enviar", "documentos", "escrituras", "dni"];
        const messageBodyLower = body.toLowerCase();
        const containsKeyword = keywords.some(keyword => messageBodyLower.includes(keyword));

        if (containsKeyword && to.length > 0) {
            // Simulate a delay for IA processing
            setTimeout(() => {
                const recipientLabel = users.find(u => u.value === to[0])?.label || to[0];
                toast({
                    title: "🤖 IA: Tarea Automática Creada",
                    description: `Hemos detectado una acción en tu mensaje y creado una tarea para ${recipientLabel}.`,
                });
            }, 1500);
        }

        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Redactar Nuevo Mensaje</DialogTitle>
                    <DialogDescription>
                        Selecciona el canal, los destinatarios y redacta tu mensaje.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSendMessage} className="space-y-4 py-4">
                    
                    <RadioGroup defaultValue="internal" onValueChange={(value) => setChannel(value as any)} className="grid grid-cols-2 gap-4">
                        <div>
                            <RadioGroupItem value="internal" id="r1" className="peer sr-only" />
                            <Label htmlFor="r1" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                <MessageSquare className="mb-3 h-6 w-6" />
                                Mensaje Interno
                            </Label>
                        </div>

                        <div>
                             <RadioGroupItem value="whatsapp" id="r2" className="peer sr-only" />
                             <Label htmlFor="r2" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                <Phone className="mb-3 h-6 w-6" />
                                WhatsApp
                            </Label>
                        </div>
                    </RadioGroup>

                    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4">
                        <Label htmlFor="to-input" className="text-sm text-muted-foreground">Para:</Label>
                        <MultiSelectCombobox
                            options={users}
                            selected={to}
                            onChange={setTo}
                            placeholder="Selecciona destinatarios..."
                            className="w-full"
                        />
                        {channel === 'internal' && (
                            <div className="flex gap-2">
                                <Button type="button" variant="link" className="p-0 h-auto text-muted-foreground" onClick={() => setShowCc(!showCc)}>CC</Button>
                                <Button type="button" variant="link" className="p-0 h-auto text-muted-foreground" onClick={() => setShowBcc(!showBcc)}>CCO</Button>
                            </div>
                        )}
                    </div>

                    {showCc && channel === 'internal' && (
                        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 pl-1">
                            <Label htmlFor="cc-input" className="text-sm text-muted-foreground">CC:</Label>
                            <MultiSelectCombobox
                                options={users}
                                selected={cc}
                                onChange={setCc}
                                placeholder="Añadir destinatarios en copia..."
                                className="w-full"
                            />
                        </div>
                    )}
                    {showBcc && channel === 'internal' && (
                        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 pl-1">
                            <Label htmlFor="bcc-input" className="text-sm text-muted-foreground">CCO:</Label>
                            <MultiSelectCombobox
                                options={users}
                                selected={bcc}
                                onChange={setBcc}
                                placeholder="Añadir destinatarios en copia oculta..."
                                className="w-full"
                            />
                        </div>
                    )}

                    <div className="border-t pt-4">
                        <Label htmlFor="subject" className="sr-only">Asunto</Label>
                        <Input
                            id="subject"
                            name="subject"
                            placeholder="Asunto"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="border-none shadow-none focus-visible:ring-0 text-base"
                            disabled={channel === 'whatsapp'}
                        />
                    </div>

                    <div className="border-t pt-4">
                        <Label htmlFor="message" className="sr-only">Mensaje</Label>
                        <Textarea
                            id="message"
                            name="message"
                            placeholder="Escribe aquí tu mensaje..."
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            className="min-h-[250px] border-none shadow-none focus-visible:ring-0"
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit">
                            <Send className="mr-2 h-4 w-4" />
                            Enviar Mensaje
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
