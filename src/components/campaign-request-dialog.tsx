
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
import { Send } from "lucide-react";
import { useAuth } from "@/context/auth-context";

interface CampaignRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  providerEmail?: string;
  providerName?: string;
  campaignName?: string;
}

export function CampaignRequestDialog({ open, onOpenChange, providerEmail, providerName, campaignName }: CampaignRequestDialogProps) {
    const { user } = useAuth();
    const { toast } = useToast();

    const [subject, setSubject] = React.useState("");
    const [body, setBody] = React.useState("");
    
    React.useEffect(() => {
        if (open && providerName && campaignName) {
            const defaultSubject = `Interés en Campaña: "${campaignName}"`;
            const defaultBody = `
Estimados Sres. de ${providerName},

Mi nombre es ${user?.name || '[Tu Nombre]'} y les escribo desde Synergy Sales Hub.

Estamos muy interesados en su campaña "${campaignName}" y nos gustaría recibir más información sobre las condiciones para poder colaborar con ustedes y ofrecerla a nuestros clientes.

Quedamos a la espera de su respuesta.

Reciban un cordial saludo,
${user?.name || '[Tu Nombre]'}
Synergy Sales Hub
            `.trim();

            setSubject(defaultSubject);
            setBody(defaultBody);
        }
    }, [open, providerName, campaignName, user?.name]);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Sending request:", { to: providerEmail, subject, body });
        toast({
            title: "Solicitud Enviada",
            description: `Se ha enviado un email a ${providerName} mostrando su interés.`,
        });
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Solicitar Información de Campaña</DialogTitle>
                    <DialogDescription>
                        Revisa y envía este email para mostrar tu interés en la campaña "{campaignName}" al proveedor "{providerName}".
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSendMessage} className="space-y-4 py-4">
                    <div>
                        <Label htmlFor="to">Para:</Label>
                        <Input id="to" readOnly value={providerEmail || ""} />
                    </div>
                    <div>
                        <Label htmlFor="subject">Asunto:</Label>
                        <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="body">Mensaje:</Label>
                        <Textarea id="body" value={body} onChange={(e) => setBody(e.target.value)} className="min-h-[250px]" />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit">
                            <Send className="mr-2 h-4 w-4" />
                            Enviar Solicitud
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

