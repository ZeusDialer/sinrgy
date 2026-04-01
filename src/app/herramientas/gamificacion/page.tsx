
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trophy, Award, Medal, Gamepad2, Ticket, Flag, Zap, Lock, Star, Users, AlertTriangle, Gift, Bot, AlertCircle, Loader2, Banknote, Car, MoreVertical } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getUserGamesState, playGameAction, type UserGamesState, type GameConfig } from "@/ai/flows/gamification-flow";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth-context";
import { Badge } from "@/components/ui/badge";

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

// Component for the red X marker in Bingo
const BingoMarker = () => (
    <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-80">
        <path d="M20 20 L80 80" stroke="red" strokeWidth="8" strokeLinecap="round" />
        <path d="M80 20 L20 80" stroke="red" strokeWidth="8" strokeLinecap="round" />
    </svg>
);


const ROULETTE_NUMBERS = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const ROULETTE_COLORS: { [key: number]: string } = {
    0: '#008000', 
    1: '#FF0000', 2: '#000000', 3: '#FF0000', 4: '#000000', 5: '#FF0000', 6: '#000000', 7: '#FF0000', 8: '#000000', 9: '#FF0000', 10: '#000000',
    11: '#000000', 12: '#FF0000', 13: '#000000', 14: '#FF0000', 15: '#000000', 16: '#FF0000', 17: '#000000', 18: '#FF0000', 19: '#FF0000',
    20: '#000000', 21: '#FF0000', 22: '#000000', 23: '#FF0000', 24: '#000000', 25: '#FF0000', 26: '#000000', 27: '#FF0000', 28: '#000000',
    29: '#000000', 30: '#FF0000', 31: '#000000', 32: '#FF0000', 33: '#000000', 34: '#FF0000', 35: '#000000', 36: '#FF0000'
};

const RouletteWheel = ({ wheelRotation, ballRotation, winningNumber, isSpinning }: { wheelRotation: number, ballRotation: number, winningNumber: number | null, isSpinning: boolean }) => {
    const angleStep = 360 / ROULETTE_NUMBERS.length;
    return (
        <div className="w-96 h-96 relative flex items-center justify-center">
            <svg viewBox="0 0 200 200" className="w-full h-full">
                {/* Outer decorative circle */}
                <circle cx="100" cy="100" r="98" fill="#4a2c2a" stroke="#d4af37" strokeWidth="2" />
                <g style={{ transform: `rotate(${wheelRotation}deg)`, transformOrigin: 'center', transition: 'transform 5s ease-out' }}>
                    {ROULETTE_NUMBERS.map((number, index) => {
                        const angle = index * angleStep;
                        const x1 = 100 + 40 * Math.cos((angle - angleStep / 2) * Math.PI / 180);
                        const y1 = 100 + 40 * Math.sin((angle - angleStep / 2) * Math.PI / 180);
                        const x2 = 100 + 95 * Math.cos((angle - angleStep / 2) * Math.PI / 180);
                        const y2 = 100 + 95 * Math.sin((angle - angleStep / 2) * Math.PI / 180);

                        const textAngle = angle;
                        const textX = 100 + 85 * Math.cos(textAngle * Math.PI / 180);
                        const textY = 100 + 85 * Math.sin(textAngle * Math.PI / 180);

                        return (
                            <React.Fragment key={number}>
                                <path
                                    d={`M ${x1} ${y1} A 55 55 0 0 1 ${x2} ${y2} L 100 100 Z`}
                                    fill={ROULETTE_COLORS[number]}
                                />
                                <text
                                    x={textX}
                                    y={textY}
                                    fill="white"
                                    fontSize="8"
                                    textAnchor="middle"
                                    alignmentBaseline="middle"
                                    transform={`rotate(${textAngle + 90}, ${textX}, ${textY})`}
                                >
                                    {number}
                                </text>
                            </React.Fragment>
                        );
                    })}
                     <circle cx="100" cy="100" r="40" fill="#2c1a19" stroke="#d4af37" strokeWidth="2" />
                </g>
                <g style={{ transform: `rotate(${ballRotation}deg)`, transformOrigin: 'center', transition: 'transform 4s ease-out' }}>
                    <circle cx="100" cy="20" r="4" fill="white" />
                </g>
                 {winningNumber !== null && !isSpinning && (
                    <text
                        x="100"
                        y="105"
                        fill="gold"
                        fontSize="20"
                        fontWeight="bold"
                        textAnchor="middle"
                        stroke="black"
                        strokeWidth="0.5"
                    >
                        {winningNumber}
                    </text>
                 )}
            </svg>
        </div>
    );
};

const PrizeCheque = ({ prize, agent, onAnimationEnd }: { prize: string, agent: string, onAnimationEnd: () => void }) => {
    React.useEffect(() => {
        const timer = setTimeout(onAnimationEnd, 5000); // Animation duration
        return () => clearTimeout(timer);
    }, [onAnimationEnd]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
            <div className="animate-slide-in-out">
                <Card className="w-[400px] bg-gradient-to-br from-yellow-50 to-amber-100 border-2 border-amber-400 shadow-2xl">
                    <CardHeader className="text-center">
                        <CardTitle className="text-amber-600">¡ENHORABUENA!</CardTitle>
                        <CardDescription>Has ganado un premio</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center space-y-2">
                        <p className="text-lg font-semibold">{agent}</p>
                        <div className="p-4 rounded-md bg-amber-200/50">
                            <p className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-600 drop-shadow-md">
                                {prize}
                            </p>
                        </div>
                         <Banknote className="h-10 w-10 text-amber-500 mx-auto mt-2"/>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

const useCountdown = (targetDate: string | null) => {
    const countDownDate = targetDate ? new Date(targetDate).getTime() : null;

    const [countDown, setCountDown] = React.useState(
        countDownDate ? countDownDate - new Date().getTime() : 0
    );

    React.useEffect(() => {
        if (!countDownDate) return;

        const interval = setInterval(() => {
            setCountDown(countDownDate - new Date().getTime());
        }, 1000);

        return () => clearInterval(interval);
    }, [countDownDate]);

    const days = Math.floor(countDown / (1000 * 60 * 60 * 24));
    const hours = Math.floor((countDown % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((countDown % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((countDown % (1000 * 60)) / 1000);

    return { days, hours, minutes, seconds, isFinished: countDown < 0 };
};

const CountdownTimer = ({ targetDate, isDigital }: { targetDate: string, isDigital?: boolean }) => {
    const { hours, minutes, seconds, isFinished } = useCountdown(targetDate);

    if (isFinished) {
        return <p className="font-bold text-lg text-destructive">¡Tiempo Terminado!</p>;
    }
    
    if (isDigital) {
        return (
            <div className="font-mono text-6xl font-bold bg-gradient-to-r from-primary to-chart-1 bg-clip-text text-transparent">
                <span>{String(hours).padStart(2, '0')}</span>:
                <span>{String(minutes).padStart(2, '0')}</span>:
                <span>{String(seconds).padStart(2, '0')}</span>
            </div>
        )
    }

    return (
        <div className="flex items-center gap-2 font-mono text-lg font-semibold">
            <span className="p-2 bg-primary/10 text-primary rounded-md">{String(hours).padStart(2, '0')}h</span>
            <span className="p-2 bg-primary/10 text-primary rounded-md">{String(minutes).padStart(2, '0')}m</span>
            <span className="p-2 bg-primary/10 text-primary rounded-md">{String(seconds).padStart(2, '0')}s</span>
        </div>
    );
};

export default function GamificacionPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = React.useState(true);
    const [isActing, setIsActing] = React.useState<Record<string, boolean>>({});
    const [activeGames, setActiveGames] = React.useState<GameConfig[]>([]);
    const [gamesState, setGamesState] = React.useState<UserGamesState | null>(null);
    const [rouletteInfo, setRouletteInfo] = React.useState({ ballRotation: 0, wheelRotation: 0, isSpinning: false, winningNumber: null as number | null });
    const [betNumber, setBetNumber] = React.useState<string>("0");
    const [prizeWon, setPrizeWon] = React.useState<{ prize: string, agent: string } | null>(null);

    const fetchState = React.useCallback(async () => {
        try {
            const { activeGames, gamesState } = await getUserGamesState();
            setActiveGames(activeGames);
            setGamesState(gamesState);
            setRouletteInfo(prev => ({...prev, winningNumber: gamesState.ruleta.lastResult }))
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar el estado de los juegos.' });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);
    
    React.useEffect(() => {
        fetchState();
    }, [fetchState]);

    const { isFinished: isLightningFinished } = useCountdown(gamesState?.lightningSale?.endTime || null);

    const handleGameAction = async (gameId: string, action: string, payload?: any) => {
        setIsActing(prev => ({ ...prev, [gameId]: true }));
        if(gameId === 'ruleta' && action === 'spin') {
            setRouletteInfo({ ballRotation: Math.random() * 360 + 360 * 3, wheelRotation: -(Math.random() * 360 + 360 * 3), isSpinning: true, winningNumber: null });
        }
        
        try {
            const result = await playGameAction({ gameId, action, payload });
            
            await new Promise(resolve => setTimeout(resolve, gameId === 'ruleta' ? 5000 : 500));

            if (result.newState) {
                setGamesState(result.newState.gamesState);
                 if (gameId === 'ruleta' && action === 'spin') {
                    setRouletteInfo(prev => ({ ...prev, isSpinning: false, winningNumber: result.newState.gamesState.ruleta.lastResult }));
                 }
            }
            if (result.message) {
                toast({
                    title: result.title || "¡Acción completada!",
                    description: result.message,
                });
                // Check if a prize was mentioned in the message
                const prizeMatch = result.message.match(/Has ganado: (.*?)\./);
                if (prizeMatch && prizeMatch[1]) {
                     setPrizeWon({ prize: prizeMatch[1], agent: user?.name || "Agente" });
                }
            }
             if (result.title?.includes('¡LÍNEA!') || result.title?.includes('¡BINGO!')) {
                 const prizeConfig = activeGames.find(g => g.id === 'bingo')?.settings.prizes;
                 const prizeKey = result.title.includes('¡LÍNEA!') ? 'linea' : 'bingo';
                 const prizeValue = prizeConfig?.find(p => p.for === prizeKey)?.value || 'un premio especial';
                 setPrizeWon({ prize: prizeValue, agent: user?.name || "Agente" });
             }

             if (gameId === 'carrera' && result.title?.includes("¡META!")) {
                 const prizeConfig = activeGames.find(g => g.id === 'carrera')?.settings.prizes;
                 const prizeValue = prizeConfig?.find(p => p.for === '1er Puesto')?.value || 'un gran premio';
                 setPrizeWon({ prize: prizeValue, agent: user?.name || "Agente" });
             }

        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'La acción no se pudo completar.' });
        } finally {
            setIsActing(prev => ({ ...prev, [gameId]: false }));
        }
    }

    const getRankIcon = (rank: number) => {
        switch (rank) {
            case 1: return <Trophy className="h-5 w-5 text-yellow-500" />;
            case 2: return <Award className="h-5 w-5 text-gray-400" />;
            case 3: return <Medal className="h-5 w-5 text-orange-400" />;
            default: return <span className="w-5 text-center">{rank}</span>;
        }
    };

    if (isLoading || !gamesState) {
        return (
            <div className="flex flex-1 items-center justify-center p-4 md:p-8">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="flex flex-1 flex-col p-4 md:p-8 space-y-6">
            {prizeWon && <PrizeCheque {...prizeWon} onAnimationEnd={() => setPrizeWon(null)} />}
            <div>
                <h1 className="text-3xl font-bold">Gamificación y Competiciones</h1>
                <p className="text-muted-foreground">Participa en los juegos, consigue premios y lidera el ranking.</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Gamepad2/> Panel de Juegos</CardTitle>
                    <CardDescription>Aquí encontrarás todos los juegos y competiciones activas. Cada venta que registres puede darte una recompensa.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="ranking" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 lg:grid-cols-10 h-auto">
                            {activeGames.map(game => {
                                const Icon = iconMap[game.id] || Gamepad2;
                                return (
                                <TabsTrigger key={game.id} value={game.id} className="flex flex-col h-16 gap-1 p-1 text-xs">
                                    <Icon className="h-5 w-5"/>
                                    <span>{game.name}</span>
                                </TabsTrigger>
                            )})}
                        </TabsList>
                        
                        <TabsContent value="ranking" className="pt-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className='flex items-center gap-2'><Star className="h-6 w-6"/>Ranking de la Semana</CardTitle>
                                    <CardDescription>{activeGames.find(g => g.id === 'ranking')?.settings.rules}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-gradient-to-r from-primary to-chart-1 text-white">
                                                <TableHead className="w-[50px] text-white rounded-tl-lg">Pos.</TableHead>
                                                <TableHead className="text-white">Vendedor</TableHead>
                                                <TableHead className="text-white">Equipo</TableHead>
                                                <TableHead className="text-right text-white rounded-tr-lg">Ventas</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {gamesState.ranking.data.map((seller) => (
                                                <TableRow key={seller.rank} className={cn(seller.rank <= 3 && 'font-bold')}>
                                                    <TableCell className="flex items-center justify-center">{getRankIcon(seller.rank)}</TableCell>
                                                    <TableCell>{seller.name}</TableCell>
                                                    <TableCell>{seller.team}</TableCell>
                                                    <TableCell className="text-right">{seller.sales}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        
                        <TabsContent value="bingo" className="pt-4">
                            <Card>
                                 <CardHeader>
                                    <CardTitle className='flex items-center gap-2'><Ticket className="h-6 w-6"/>Bingo de Ventas</CardTitle>
                                    <CardDescription>{activeGames.find(g => g.id === 'bingo')?.settings.rules}</CardDescription>
                                 </CardHeader>
                                 <CardContent className="flex flex-col items-center gap-4">
                                    <p>Progreso: <span className="font-bold">{gamesState.bingo.card.filter(c => c.completado).length} / 15 casillas</span></p>
                                    <div className="grid grid-rows-3 grid-cols-5 gap-2 p-4 bg-gradient-to-r from-primary to-chart-1 border-4 border-primary/20 rounded-lg">
                                        {gamesState.bingo.card.map((cell, index) => (
                                            <button 
                                                key={index} 
                                                onClick={() => handleGameAction('bingo', 'mark_cell', { index })} 
                                                disabled={isActing['bingo']}
                                                className={cn(
                                                    "relative flex items-center justify-center text-center p-2 border-2 border-primary/30 rounded-md h-24 w-28 text-xs transition-all bg-white dark:bg-slate-800",
                                                    cell.completado ? "shadow-inner" : "hover:bg-blue-50 dark:hover:bg-slate-700",
                                                    isActing['bingo'] ? "cursor-not-allowed" : "cursor-pointer"
                                                )}>
                                                <span className={cn("z-10", cell.completado && "text-gray-400 dark:text-gray-500")}>{cell.reto}</span>
                                                {cell.completado && <BingoMarker />}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                         <Button variant="outline">Ver Premios</Button>
                                    </div>
                                 </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="ruleta" className="pt-4">
                             <Card>
                                <CardHeader>
                                    <CardTitle className='flex items-center gap-2'><Gamepad2 className="h-6 w-6"/>Ruleta de la Suerte</CardTitle>
                                    <CardDescription>{activeGames.find(g => g.id === 'ruleta')?.settings.rules}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-col items-center gap-4">
                                   <RouletteWheel {...rouletteInfo} />
                                   <p>Tienes <span className="font-bold text-primary text-lg">{gamesState.ruleta.spins}</span> giro{gamesState.ruleta.spins !== 1 && 's'} disponible{gamesState.ruleta.spins !== 1 && 's'}.</p>
                                   <div className="flex gap-4 items-center">
                                        <div>
                                            <Label htmlFor="bet-number">Apuesta al número:</Label>
                                            <Select value={betNumber} onValueChange={setBetNumber}>
                                                <SelectTrigger id="bet-number" className="w-32"><SelectValue/></SelectTrigger>
                                                <SelectContent>
                                                    {Array.from({length: 37}, (_, i) => i).map(n => (
                                                        <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <Button size="lg" disabled={gamesState.ruleta.spins === 0 || isActing['ruleta']} onClick={() => handleGameAction('ruleta', 'spin', { bet: parseInt(betNumber, 10)})}>
                                            {isActing['ruleta'] && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                            ¡LANZAR RULETA!
                                        </Button>
                                   </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                         <TabsContent value="carrera" className="pt-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className='flex items-center gap-2'><Flag className="h-6 w-6"/>Carrera de Ventas</CardTitle>
                                    <CardDescription>{activeGames.find(g => g.id === 'carrera')?.settings.rules}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4 pt-8">
                                    <div className="relative h-24 w-full bg-muted rounded-full overflow-hidden">
                                        <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent_49.5%,hsl(var(--border))_49.5%,hsl(var(--border))_50.5%,transparent_50.5%)] bg-[size:3rem_100%]"></div>
                                        <div className="absolute right-0 top-0 bottom-0 flex items-center pr-4">
                                            <Trophy className="h-8 w-8 text-yellow-500" />
                                            <span className="font-bold text-lg ml-2">🏁</span>
                                        </div>
                                        
                                        <div className="absolute top-1/4 left-0 h-1/2 flex items-center transition-all duration-1000 ease-out" style={{ transform: `translateX(calc(${((gamesState.carrera.progress || 0) / (gamesState.carrera.goal || 50)) * 100}% - 20px))`}}>
                                            <Car className="h-8 w-8 text-primary" />
                                            <Badge variant="outline" className="ml-2">{user?.name || 'Tú'}</Badge>
                                        </div>
                                    </div>
                                    <p className="text-center mt-2 text-sm text-muted-foreground">Tu progreso: {gamesState.carrera.progress} / {gamesState.carrera.goal} ventas</p>
                                     <div className="flex justify-end">
                                          <Button size="sm" onClick={() => handleGameAction('carrera', 'simulate_sale')} disabled={isActing['carrera']}>
                                            {isActing['carrera'] && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                            Simular Venta (+5)
                                          </Button>
                                      </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        
                        <TabsContent value="misterio" className="pt-4">
                          <Card>
                            <CardHeader>
                              <CardTitle className="flex items-center gap-2"><Gift className="h-6 w-6" /> Premio Misterioso</CardTitle>
                              <CardDescription>{activeGames.find(g => g.id === 'misterio')?.settings.rules}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col items-center gap-4">
                              <div className="text-center">
                                <p className="font-bold">Meta Diaria: {gamesState.misterio.goal} ventas</p>
                                <p className="text-muted-foreground">Progreso: {gamesState.misterio.progress} / {gamesState.misterio.goal}</p>
                              </div>
                               <div className="relative">
                                   <Gift className={cn("h-32 w-32 text-muted-foreground transition-all", gamesState.misterio.prize && "text-yellow-400 scale-110 drop-shadow-[0_0_8px_rgba(250,204,21,0.7)]")} />
                               </div>
                               {gamesState.misterio.prize ? (
                                   <div className="text-center space-y-2">
                                       <Alert>
                                           <AlertCircle className="h-4 w-4" />
                                           <AlertTitle>¡Felicidades!</AlertTitle>
                                           <AlertDescription>
                                               Has ganado: <span className="font-bold">{gamesState.misterio.prize}</span>
                                           </AlertDescription>
                                       </Alert>
                                       <Button onClick={() => toast({ title: 'Premio Cobrado', description: 'El premio se ha añadido a tu cuenta de comisiones.'})}>
                                            <Banknote className="mr-2 h-4 w-4"/>
                                            Cobrar Premio
                                       </Button>
                                   </div>
                               ) : (
                                   <Button onClick={() => handleGameAction('misterio', 'simulate_sale')} disabled={gamesState.misterio.progress >= gamesState.misterio.goal || isActing['misterio']}>
                                        {isActing['misterio'] && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                        Simular Venta (+1)
                                   </Button>
                               )}
                            </CardContent>
                          </Card>
                        </TabsContent>

                        {activeGames.filter(g => !["ranking", "bingo", "ruleta", "carrera", "misterio"].includes(g.id)).map(game => {
                            const Icon = iconMap[game.id] || Gamepad2;
                            const state = (gamesState as any)[game.id] || {};
                            
                            return (
                          <TabsContent key={game.id} value={game.id} className="pt-4">
                              <Card>
                                  <CardHeader>
                                      <CardTitle className='flex items-center gap-2'><Icon className="h-6 w-6"/>{game.name}</CardTitle>
                                      <CardDescription>{game.settings.rules}</CardDescription>
                                  </CardHeader>
                                   <CardContent>
                                    {game.id === 'relampago' && gamesState.lightningSale.active && (
                                        <div className="flex flex-col items-center justify-center text-center space-y-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                                            {isLightningFinished ? (
                                                <div className="text-center space-y-4">
                                                    <Trophy className="h-12 w-12 text-yellow-500 mx-auto"/>
                                                    <p className="text-lg font-bold">¡Enhorabuena, has sido el mejor vendedor durante la Venta Relámpago!</p>
                                                    <Button onClick={() => toast({ title: 'Premio Cobrado', description: '¡Has recibido un bonus especial por tu rendimiento!'})}>
                                                        <Banknote className="mr-2 h-4 w-4"/>
                                                        Cobrar Premio
                                                    </Button>
                                                </div>
                                            ) : (
                                                <>
                                                    <p className="font-semibold text-yellow-600 dark:text-yellow-400">¡La Venta Relámpago termina en:</p>
                                                    <CountdownTimer targetDate={gamesState.lightningSale.endTime} isDigital />
                                                </>
                                            )}
                                        </div>
                                    )}
                                    {game.id === 'mision' && state.active && (
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center">
                                                <p>Progreso: {state.progress}/{state.goal}</p>
                                                <div className="text-right">
                                                    <p className="text-sm font-semibold">Tiempo Restante:</p>
                                                    <CountdownTimer targetDate={state.missionEndTime} />
                                                </div>
                                            </div>
                                            <Progress value={(state.progress / state.goal) * 100} />
                                        </div>
                                    )}
                                    {game.id === 'objeciones' && (
                                        <div className="space-y-2">
                                            <p className="text-center text-sm font-semibold">Has superado {state.userCount} objeciones.</p>
                                            {state.objections?.map((obj: any) => (
                                                <div key={obj.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                                                    <p>{obj.text}</p>
                                                    <Button size="sm" variant={obj.completed ? 'default' : 'outline'} onClick={() => handleGameAction('objeciones', 'complete', {id: obj.id})} className={cn(obj.completed && 'bg-green-600 hover:bg-green-700')}>
                                                        {obj.completed ? 'Superada' : 'Superar'}
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                     {game.id === 'equipos' && (
                                        <div className="space-y-4">
                                            <div className="flex justify-around items-center">
                                                <div className="text-center">
                                                    <h4 className="font-bold text-lg text-blue-500">{state.teamAlpha?.name}</h4>
                                                    <p className="text-2xl font-bold">{state.teamAlpha?.score}</p>
                                                </div>
                                                <p className="text-3xl font-bold text-muted-foreground">VS</p>
                                                 <div className="text-center">
                                                    <h4 className="font-bold text-lg text-red-500">{state.teamBeta?.name}</h4>
                                                    <p className="text-2xl font-bold">{state.teamBeta?.score}</p>
                                                </div>
                                            </div>
                                             <Progress value={(state.teamAlpha?.score / (state.teamAlpha?.score + state.teamBeta?.score)) * 100} className="[&>*]:bg-blue-500"/>
                                        </div>
                                    )}
                                    {game.id === 'fantasma' && (
                                         <div className="text-center space-y-4">
                                            <p>Estado de la Evaluación: <span className="font-bold">{state.status}</span></p>
                                            {state.lastResult !== null && (
                                                <Alert variant={state.lastResult ? 'default' : 'destructive'}>
                                                    <AlertTitle>{state.lastResult ? '¡Evaluación Superada!' : 'Evaluación No Superada'}</AlertTitle>
                                                </Alert>
                                            )}
                                            <Button onClick={() => handleGameAction('fantasma', 'evaluate')} disabled={isActing['fantasma']}>
                                                {isActing['fantasma'] && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                Simular Evaluación
                                            </Button>
                                         </div>
                                    )}
                                  </CardContent>
                              </Card>
                          </TabsContent>
                        )})}
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
