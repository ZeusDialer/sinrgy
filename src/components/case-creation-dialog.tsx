"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "./ui/use-toast";

export function CaseCreationDialog({ onCreated }: { onCreated?: () => void }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    type: "",
    priority: "Media",
    customer: "",
    product: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.type || !form.customer || !form.product) {
        toast({
            variant: "destructive",
            title: "Campos requeridos",
            description: "Por favor, completa Tipo, Cliente y Producto.",
        });
        return;
    }
    // await fetch("/api/casos", {
    //   method: "POST",
    //   body: JSON.stringify(form),
    //   headers: { "Content-Type": "application/json" },
    // });
    console.log("Creating case with mock API:", form);
    toast({
        title: "Caso Creado",
        description: `El caso de tipo "${form.type}" para ${form.customer} ha sido creado.`
    });
    setOpen(false);
    setForm({ type: "", priority: "Media", customer: "", product: "" });
    onCreated?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Crear Caso</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo Caso de Backoffice</DialogTitle>
           <DialogDescription>
            Rellena los datos para crear una nueva incidencia o gestión.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <Label htmlFor="type">Tipo de Caso</Label>
            <Input id="type" name="type" value={form.type} onChange={handleChange} placeholder="Ej: Reclamación, Consulta, Postventa..."/>
          </div>
          <div>
            <Label htmlFor="customer">Cliente</Label>
            <Input id="customer" name="customer" value={form.customer} onChange={handleChange} placeholder="Nombre del cliente"/>
          </div>
          <div>
            <Label htmlFor="product">Producto / Servicio Afectado</Label>
            <Input id="product" name="product" value={form.product} onChange={handleChange} placeholder="Ej: Plan Energía Hogar Plus"/>
          </div>
          <div>
            <Label htmlFor="priority">Prioridad</Label>
            <Input id="priority" name="priority" value={form.priority} onChange={handleChange} />
          </div>
        </div>
         <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={handleSubmit}>Guardar Caso</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
