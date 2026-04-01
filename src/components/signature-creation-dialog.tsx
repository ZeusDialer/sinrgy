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
import { useToast } from "@/hooks/use-toast";
import { Trash2, Upload, Pen, Save } from "lucide-react";
import { useAuth } from "@/context/auth-context";

interface SignatureCreationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSignatureSave: (signatureDataUrl: string) => void;
}

export function SignatureCreationDialog({ open, onOpenChange, onSignatureSave }: SignatureCreationDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = React.useState(false);

  const getMousePos = (canvas: HTMLCanvasElement, evt: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const rect = canvas.getBoundingClientRect();
    if (evt.nativeEvent instanceof MouseEvent) {
      return {
        x: evt.nativeEvent.clientX - rect.left,
        y: evt.nativeEvent.clientY - rect.top,
      };
    }
    if (evt.nativeEvent instanceof TouchEvent) {
      return {
        x: evt.nativeEvent.touches[0].clientX - rect.left,
        y: evt.nativeEvent.touches[0].clientY - rect.top,
      }
    }
    return { x: 0, y: 0 };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getMousePos(canvas, e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getMousePos(canvas, e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.closePath();
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  const handleSaveSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      // Check if canvas is empty
      const blank = document.createElement('canvas');
      blank.width = canvas.width;
      blank.height = canvas.height;
      if (canvas.toDataURL() === blank.toDataURL()) {
        toast({ variant: 'destructive', title: "Firma Vacía", description: "Por favor, dibuja tu firma antes de guardar."});
        return;
      }

      const signatureDataUrl = canvas.toDataURL();
      onSignatureSave(signatureDataUrl);
      toast({
        title: "Firma Guardada",
        description: "Tu firma digital se ha guardado y el documento se ha marcado como firmado.",
      });
      onOpenChange(false);
    }
  };

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 2;
      }
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Pen className="h-5 w-5"/>Firmar Documento Digitalmente</DialogTitle>
          <DialogDescription>
            Dibuja tu firma en el recuadro de abajo para aceptar las condiciones del documento.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <canvas
            ref={canvasRef}
            width={480}
            height={200}
            className="border rounded-md bg-white cursor-crosshair"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />
        </div>
        <DialogFooter className="justify-between">
            <div>
                <Button variant="outline" size="icon" onClick={clearCanvas}>
                    <Trash2 className="h-4 w-4"/>
                    <span className="sr-only">Limpiar</span>
                </Button>
            </div>
            <div className="flex gap-2">
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                    Cancelar
                </Button>
                <Button type="button" onClick={handleSaveSignature}>
                    <Save className="mr-2 h-4 w-4" />
                    Aceptar y Guardar Firma
                </Button>
            </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
