
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, UserPlus, Users, Edit, Trash2, Map } from "lucide-react";
import { TeamCreationDialog } from "@/components/team-creation-dialog";
import { MemberAssignmentDialog } from "@/components/member-assignment-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Tour, TourStep } from "@/components/ui/tour";

export type Commercial = {
  id: string;
  name: string;
};

export type Team = {
  id: string;
  name: string;
  coordinator: Commercial | null;
  members: Commercial[];
};

const initialTeams: Team[] = [
  {
    id: "team-1",
    name: "Equipo de Energía (Centro)",
    coordinator: { id: "user-1", name: "Juan Pérez" },
    members: [
      { id: "user-2", name: "Ana López" },
      { id: "user-3", name: "Carlos García" },
    ],
  },
  {
    id: "team-2",
    name: "Equipo de Telefonía (Norte)",
    coordinator: { id: "user-4", name: "Lucía Martínez" },
    members: [
      { id: "user-5", name: "Miguel Torres" },
    ],
  },
  {
    id: "team-3",
    name: "Equipo de Externos",
    coordinator: null,
    members: [
      { id: "user-6", name: "Sofía Rojas (Externo)" },
    ]
  }
];

const allCommercials: Commercial[] = [
    { id: "user-1", name: "Juan Pérez" },
    { id: "user-2", name: "Ana López" },
    { id: "user-3", name: "Carlos García" },
    { id: "user-4", name: "Lucía Martínez" },
    { id: "user-5", name: "Miguel Torres" },
    { id: "user-6", name: "Sofía Rojas (Externo)" },
    { id: "user-7", name: "David Gómez" },
];

const tourSteps: TourStep[] = [
    {
        selector: '#teams-title',
        title: 'Gestión de Equipos',
        content: 'Esta sección te permite organizar a tus comerciales en equipos de trabajo. Puedes crear nuevos equipos y asignarles un coordinador y miembros.',
    },
    {
        selector: '#create-team-btn',
        title: 'Crear Equipo',
        content: 'Usa este botón para crear un nuevo equipo. Se te pedirá un nombre para identificarlo.',
    },
    {
        selector: '#team-card-team-1',
        title: 'Tarjeta de Equipo',
        content: 'Cada equipo se muestra en una tarjeta. Aquí puedes ver el nombre, el coordinador asignado y los miembros que lo componen.',
        placement: 'bottom',
    },
    {
        selector: '#manage-members-btn-team-1',
        title: 'Gestionar Miembros',
        content: 'Haz clic aquí para abrir un diálogo donde podrás asignar o cambiar el coordinador del equipo y seleccionar los comerciales que formarán parte de él.',
    },
];

export default function GestionEquiposPage() {
    const [teams, setTeams] = React.useState(initialTeams);
    const [isTeamDialogOpen, setIsTeamDialogOpen] = React.useState(false);
    const [isMemberDialogOpen, setIsMemberDialogOpen] = React.useState(false);
    const [selectedTeam, setSelectedTeam] = React.useState<Team | null>(null);
    const [isTourOpen, setIsTourOpen] = React.useState(false);

    React.useEffect(() => {
        const shouldStart = sessionStorage.getItem('startTeamsTour');
        if (shouldStart === 'true') {
            setIsTourOpen(true);
            sessionStorage.removeItem('startTeamsTour');
        }
    }, []);

    const handleCreateTeam = (teamName: string) => {
        const newTeam: Team = {
            id: `team-${Date.now()}`,
            name: teamName,
            coordinator: null,
            members: [],
        };
        setTeams(prev => [...prev, newTeam]);
    };

    const handleOpenMemberDialog = (team: Team) => {
        setSelectedTeam(team);
        setIsMemberDialogOpen(true);
    };

    const handleAssignMembers = (teamId: string, coordinator: Commercial | null, members: Commercial[]) => {
        setTeams(prev => prev.map(team => 
            team.id === teamId ? { ...team, coordinator, members } : team
        ));
    };

  return (
    <TooltipProvider>
    <div className="flex flex-1 flex-col p-4 md:p-8">
      <div className="flex items-center justify-between mb-6" id="teams-title">
        <div>
            <h1 className="text-3xl font-bold">Gestión de Equipos</h1>
            <p className="text-muted-foreground">
                Crea equipos, asigna coordinadores y gestiona los comerciales de cada grupo.
            </p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                <Map className="mr-2 h-4 w-4" />
                Hacer un Tour
            </Button>
            <Button onClick={() => setIsTeamDialogOpen(true)} id="create-team-btn">
                <PlusCircle className="mr-2 h-4 w-4" />
                Crear Equipo Nuevo
            </Button>
        </div>
      </div>
      
      {teams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map(team => (
                <Card key={team.id} id={`team-card-${team.id}`}>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5"/>
                                    {team.name}
                                </CardTitle>
                                <CardDescription>
                                    Coordinador: {team.coordinator?.name || <span className="italic">Sin asignar</span>}
                                </CardDescription>
                            </div>
                            <div className="flex gap-1">
                                <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive"/></Button>
                                <Button variant="ghost" size="icon"><Edit className="h-4 w-4"/></Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <h4 className="font-semibold mb-2">Miembros del Equipo ({team.members.length})</h4>
                        {team.members.length > 0 ? (
                             <div className="flex flex-wrap gap-2">
                                {team.members.map(member => (
                                    <Tooltip key={member.id}>
                                        <TooltipTrigger asChild>
                                            <Avatar>
                                                <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                            </Avatar>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{member.name}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground italic">No hay miembros asignados.</p>
                        )}
                       <div className="flex justify-end mt-4">
                         <Button variant="outline" size="sm" onClick={() => handleOpenMemberDialog(team)} id={`manage-members-btn-${team.id}`}>
                            <UserPlus className="mr-2 h-4 w-4"/>
                            Gestionar Miembros
                         </Button>
                       </div>
                    </CardContent>
                </Card>
            ))}
        </div>
      ) : (
        <Card>
            <CardContent>
                <div className="text-center py-20 border-2 border-dashed rounded-lg">
                    <h3 className="text-xl font-medium">No hay equipos configurados</h3>
                    <p className="text-md text-muted-foreground mt-2">
                        Crea tu primer equipo para empezar a organizar a tus comerciales.
                    </p>
                </div>
            </CardContent>
        </Card>
      )}
    </div>
    <TeamCreationDialog 
        open={isTeamDialogOpen}
        onOpenChange={setIsTeamDialogOpen}
        onTeamCreated={handleCreateTeam}
    />
    <MemberAssignmentDialog
        key={selectedTeam?.id || 'member-dialog'}
        open={isMemberDialogOpen}
        onOpenChange={setIsMemberDialogOpen}
        team={selectedTeam}
        allCommercials={allCommercials}
        onAssign={handleAssignMembers}
    />
    <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
    </TooltipProvider>
  );
}
