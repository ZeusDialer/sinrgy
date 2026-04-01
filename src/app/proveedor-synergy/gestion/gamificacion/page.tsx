
"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { PlusCircle, Trash2, Settings, Ticket, Gamepad2, Flag, Zap, Lock, Star, Users, AlertTriangle, Gift, Bot, Loader2, RotateCcw, Map } from 'lucide-react';
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getGamesConfig, saveGamesConfig, type GameConfig } from '@/ai/flows/gamification-flow';
import { Tour, TourStep } from '@/components/ui/tour';

const iconMap: { [key: string]: React.ElementType } = {
    ranking: Star,
    bingo: Ticket,
    ruleta: Gamepad2,
    carrera: Flag,
    relampago: Zap,
    mision: Lock,
    objeciones: AlertTriangle,
    misterio: Gift,
    equipos: Users,
    fantasma: Bot,
};

const tourSteps: TourStep[] = [
    {
        selector: '#gamificacion-title',
        title: 'Gestión de Gamificación',
        content: 'Este es tu centro de control para los juegos. Aquí puedes activar, desactivar y configurar en detalle cada una de las competiciones para tus comerciales.'
    },
    {
        selector: '#juegos-tabs',
        title: 'Selección de Juegos',
        content: 'Navega por estas pestañas para seleccionar y configurar cada juego individualmente, desde el Ranking Semanal hasta la Carrera de Ventas.'
    },
    {
        selector: '#game-settings-ranking',
        title: 'Configuración Detallada',
        content: 'Dentro de cada pestaña, puedes definir las reglas, los premios, y otros parámetros específicos para cada juego. Los cambios que hagas aquí se reflejarán en el panel de los agentes.'
    },
    {
        selector: '#save-all-config-btn',
        title: 'Guardar Configuración',
        content: 'Una vez que hayas ajustado todos los juegos, no olvides hacer clic aquí para guardar la configuración global. Esto aplicará todos los cambios en la plataforma.'
    }
];

export default function GamificacionPage() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = React.useState(true);
    const [isSaving, setIsSaving] = React.useState(false);
    const [games, setGames] = React.useState<GameConfig[]>([]);
    const [isTourOpen, setIsTourOpen] = React.useState(false);

    React.useEffect(() => {
        const fetchConfig = async () => {
            setIsLoading(true);
            try {
                const config = await getGamesConfig();
                setGames(config);
            } catch (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar la configuración de juegos.' });
            } finally {
                setIsLoading(false);
            }
        };
        fetchConfig();
    }, [toast]);

    const handleToggleGame = (gameId: string) => {
        setGames(prev => prev.map(game => game.id === gameId ? { ...game, active: !game.active } : game));
    };
    
    const handleSettingsChange = (gameId: string, field: string, value: string | number | boolean) => {
        setGames(prev => prev.map(game => game.id === gameId ? { ...game, settings: { ...game.settings, [field]: value } } : game));
    };

    const handlePrizeChange = (gameId: string, index: number, field: string, value: string) => {
        setGames(prev => prev.map(game => {
            if (game.id !== gameId) return game;
            const newPrizes = [...(game.settings.prizes || [])];
            newPrizes[index] = { ...newPrizes[index], [field]: value };
            return { ...game, settings: { ...game.settings, prizes: newPrizes } };
        }));
    };
    
    const handleAddPrize = (gameId: string) => {
        setGames(prev => prev.map(game => {
            if (game.id !== gameId) return game;
            const newPrizes = [...(game.settings.prizes || [])];
            const newPrize = gameId === 'ruleta' ? { name: '', probability: '' } : { for: '', value: '' };
            newPrizes.push(newPrize as any);
            return { ...game, settings: { ...game.settings, prizes: newPrizes } };
        }));
    };
    
    const handleRemovePrize = (gameId: string, index: number) => {
        setGames(prev => prev.map(game => {
            if (game.id !== gameId) return game;
            const newPrizes = [...(game.settings.prizes || [])];
            newPrizes.splice(index, 1);
            return { ...game, settings: { ...game.settings, prizes: newPrizes } };
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await saveGamesConfig({ games });
            toast({
                title: "Configuración Guardada",
                description: "Todos los ajustes de gamificación han sido guardados.",
            });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar la configuración.' });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-1 items-center justify-center p-4 md:p-8">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <>
        <div className="flex flex-1 flex-col p-4 md:p-8 space-y-6">
            <div className="flex items-center justify-between" id="gamificacion-title">
                <div>
                    <h1 className="text-3xl font-bold">Gestión de Gamificación</h1>
                    <p className="text-muted-foreground">Activa, desactiva y configura las herramientas de ranking y juegos.</p>
                </div>
                <Button variant="outline" onClick={() => setIsTourOpen(true)}>
                    <Map className="mr-2 h-4 w-4"/> Hacer un Tour
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Gamepad2 /> Panel de Administración de Juegos</CardTitle>
                    <CardDescription>
                        Configura cada juego de forma individual. Los cambios se aplicarán en el panel de los comerciales.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="ranking" className="w-full" id="juegos-tabs">
                        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 lg:grid-cols-10 h-auto">
                            {games.map(game => {
                                const Icon = iconMap[game.id] || Gamepad2;
                                return (
                                <TabsTrigger key={game.id} value={game.id} className="flex flex-col h-16 gap-1 p-1 text-xs">
                                    <Icon className="h-5 w-5"/>
                                    <span>{game.name}</span>
                                </TabsTrigger>
                            )})}
                        </TabsList>

                        {games.map(game => {
                             const settings = game.settings;
                             const isActive = game.active;
                             const Icon = iconMap[game.id] || Gamepad2;
                             return (
                            <TabsContent key={game.id} value={game.id} className="pt-4" id={`game-settings-${game.id}`}>
                                <div className="p-4 border rounded-lg space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor={`${game.id}-switch`} className="text-lg font-medium flex items-center gap-2">
                                            <Icon className="h-5 w-5" /> {game.name}
                                        </Label>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm text-muted-foreground">{isActive ? "Activo" : "Inactivo"}</span>
                                            <Switch 
                                                id={`${game.id}-switch`} 
                                                checked={isActive} 
                                                onCheckedChange={() => handleToggleGame(game.id)}
                                            />
                                        </div>
                                    </div>
                                    <Separator />
                                    
                                    <div className="space-y-4">
                                        <div>
                                            <Label className="font-semibold">Reglas del Juego</Label>
                                            <Textarea 
                                                className="mt-2" 
                                                placeholder={`Describe las reglas y objetivos del juego "${game.name}".`} 
                                                value={settings.rules || ''}
                                                onChange={(e) => handleSettingsChange(game.id, 'rules', e.target.value)}
                                                disabled={!isActive}
                                            />
                                        </div>

                                        {game.id === 'ranking' && (
                                            <div className="space-y-4">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                     <div>
                                                        <Label className="font-semibold">Ámbito del Ranking</Label>
                                                         <Select value={settings.rankingScope || 'todos'} onValueChange={(value) => handleSettingsChange(game.id, 'rankingScope', value)} disabled={!isActive}>
                                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="todos">Todos los comerciales</SelectItem>
                                                                <SelectItem value="internos">Solo Internos</SelectItem>
                                                                <SelectItem value="externos">Solo Externos</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                     </div>
                                                     <div>
                                                        <Label className="font-semibold">Duración de la Competición</Label>
                                                        <Select value={settings.rankingDuration || 'semanal'} onValueChange={(value) => handleSettingsChange(game.id, 'rankingDuration', value)} disabled={!isActive}>
                                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="semanal">Semanal</SelectItem>
                                                                <SelectItem value="mensual">Mensual</SelectItem>
                                                                <SelectItem value="personalizado">Personalizado (días)</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                     </div>
                                                </div>
                                                 <div className='flex justify-end'>
                                                    <Button variant="outline" size="sm" onClick={() => console.log('Reiniciando ranking...')} disabled={!isActive}>
                                                        <RotateCcw className="mr-2 h-4 w-4"/> Reinicio Manual del Ranking
                                                    </Button>
                                                 </div>
                                            </div>
                                        )}
                                        
                                        {game.id === 'carrera' && (
                                             <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label className="font-semibold">Distancia de la Carrera</Label>
                                                    <Input type="number" placeholder="Ej: 50 (ventas)" value={settings.distance || ''} onChange={(e) => handleSettingsChange(game.id, 'distance', Number(e.target.value))} disabled={!isActive} />
                                                </div>
                                                 <div className="space-y-2">
                                                    <Label className="font-semibold">Regla de Desempate</Label>
                                                    <Select value={settings.tiebreaker} onValueChange={(value) => handleSettingsChange(game.id, 'tiebreaker', value)} disabled={!isActive}>
                                                        <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="primero">Primero en llegar</SelectItem>
                                                            <SelectItem value="importe">Mayor importe total</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                 </div>
                                             </div>
                                        )}

                                        {game.id === 'relampago' && (
                                             <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label className="font-semibold">Horario (Cron)</Label>
                                                    <Input placeholder="Ej: 0 15 * * 1-5 (L-V a las 15:00)" value={settings.cron || ''} onChange={(e) => handleSettingsChange(game.id, 'cron', e.target.value)} disabled={!isActive} />
                                                </div>
                                                 <div className="space-y-2">
                                                    <Label className="font-semibold">Multiplicador de Puntos</Label>
                                                     <Input type="number" placeholder="2" value={settings.multiplier || ''} onChange={(e) => handleSettingsChange(game.id, 'multiplier', Number(e.target.value))} disabled={!isActive} />
                                                 </div>
                                             </div>
                                        )}

                                        <div className="space-y-2">
                                            <Label className="font-semibold">Premios</Label>
                                            {(settings.prizes || []).map((prize: any, index: number) => (
                                                <div key={index} className="flex items-center gap-2">
                                                    <Input 
                                                        value={prize.for || prize.name || ''} 
                                                        onChange={(e) => handlePrizeChange(game.id, index, prize.for !== undefined ? 'for' : 'name', e.target.value)}
                                                        placeholder={game.id === 'ruleta' ? 'Nombre del premio' : 'Condición (ej: 1ª Línea)'}
                                                        disabled={!isActive}
                                                    />
                                                    <Input 
                                                        value={prize.value || prize.probability || ''} 
                                                        onChange={(e) => handlePrizeChange(game.id, index, prize.value !== undefined ? 'value' : 'probability', e.target.value)}
                                                        placeholder={game.id === 'ruleta' ? 'Probabilidad (%)' : 'Premio (ej: 50€)'}
                                                        disabled={!isActive}
                                                    />
                                                    <Button variant="ghost" size="icon" onClick={() => handleRemovePrize(game.id, index)} disabled={!isActive}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                                </div>
                                            ))}
                                            {(game.id === 'bingo' || game.id === 'ruleta' || game.id === 'carrera' || game.id === 'mision' || game.id === 'objeciones' || game.id === 'misterio' || game.id === 'equipos' || game.id === 'fantasma' || game.id === 'relampago') && (
                                                <Button variant="outline" size="sm" onClick={() => handleAddPrize(game.id)} disabled={!isActive}><PlusCircle className="mr-2 h-4 w-4"/> Añadir Premio</Button>
                                            )}
                                        </div>
                                    </div>
                                    
                                </div>
                            </TabsContent>
                        )})}
                    </Tabs>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button onClick={handleSave} disabled={isSaving} id="save-all-config-btn">
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Settings className="mr-2 h-4 w-4"/>}
                    Guardar Toda la Configuración
                </Button>
            </div>
        </div>
        <Tour steps={tourSteps} isOpen={isTourOpen} onOpenChange={setIsTourOpen} />
        </>
    );
}
