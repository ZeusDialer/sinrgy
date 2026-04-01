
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
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Team, Commercial } from "@/app/gestion/equipos/page";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { MultiSelectFilter } from "./ui/multi-select-filter";

interface MemberAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  team: Team | null;
  allCommercials: Commercial[];
  onAssign: (teamId: string, coordinator: Commercial | null, members: Commercial[]) => void;
}

export function MemberAssignmentDialog({ open, onOpenChange, team, allCommercials, onAssign }: MemberAssignmentDialogProps) {
  const { toast } = useToast();
  const [coordinatorId, setCoordinatorId] = React.useState<string | undefined>(team?.coordinator?.id);
  const [memberIds, setMemberIds] = React.useState<string[]>(team?.members.map(m => m.id) || []);

  React.useEffect(() => {
    if (team) {
      setCoordinatorId(team.coordinator?.id);
      setMemberIds(team.members.map(m => m.id));
    }
  }, [team]);

  const handleSave = () => {
    if (!team) return;
    
    const newCoordinator = allCommercials.find(c => c.id === coordinatorId) || null;
    const newMembers = allCommercials.filter(c => memberIds.includes(c.id));

    onAssign(team.id, newCoordinator, newMembers);
    
    toast({
      title: "Equipo Actualizado",
      description: `Los miembros del equipo '${team.name}' han sido actualizados.`,
    });
    onOpenChange(false);
  };
  
  const commercialOptions = allCommercials.map(c => ({ value: c.id, label: c.name }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Gestionar Miembros de "{team?.name}"</DialogTitle>
          <DialogDescription>
            Asigna un coordinador y los comerciales que pertenecerán a este equipo.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div>
            <Label htmlFor="coordinator-select">Coordinador del Equipo</Label>
            <Select value={coordinatorId} onValueChange={setCoordinatorId}>
                <SelectTrigger id="coordinator-select">
                    <SelectValue placeholder="Seleccionar coordinador..."/>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="none">-- Sin Coordinador --</SelectItem>
                    {allCommercials.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
           <div>
            <Label>Miembros del Equipo</Label>
             <MultiSelectFilter
                options={commercialOptions}
                selected={memberIds}
                onChange={setMemberIds}
                placeholder="Seleccionar miembros..."
                className="w-full"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleSave}>
            Guardar Cambios
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
