
"use client";

import { useState } from "react";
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

interface TeamCreationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTeamCreated: (name: string) => void;
}

export function TeamCreationDialog({ open, onOpenChange, onTeamCreated }: TeamCreationDialogProps) {
  const { toast } = useToast();
  const [teamName, setTeamName] = useState("");

  const handleCreate = () => {
    if (teamName.trim().length === 0) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "El nombre del equipo no puede estar vacío.",
      });
      return;
    }
    onTeamCreated(teamName);
    toast({
      title: "Equipo Creado",
      description: `El equipo '${teamName}' ha sido creado con éxito.`,
    });
    onOpenChange(false);
    setTeamName("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Equipo</DialogTitle>
          <DialogDescription>
            Dale un nombre al nuevo equipo de ventas.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Nombre
            </Label>
            <Input
              id="name"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="col-span-3"
              placeholder="Ej: Equipo A - Energía"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleCreate}>
            Crear Equipo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
