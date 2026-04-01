'use server';
/**
 * @fileOverview Flujo para gestionar la lógica de gamificación.
 * - getGamesConfig: Obtiene la configuración de los juegos para el panel de admin.
 * - saveGamesConfig: Guarda la configuración de los juegos desde el panel de admin.
 * - getUserGamesState: Obtiene el estado actual de los juegos para un usuario.
 * - playGameAction: Procesa una acción de un jugador en un juego específico.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// --- SCHEMAS ---

const PrizeSchema = z.object({
    for: z.string().optional(),
    name: z.string().optional(),
    value: z.string().optional(),
    probability: z.string().optional(),
});

const GameSettingsSchema = z.object({
    rules: z.string(),
    prizes: z.array(PrizeSchema),
    // Carrera
    distance: z.number().optional(),
    tiebreaker: z.string().optional(),
    // Venta Relampago
    cron: z.string().optional(),
    multiplier: z.number().optional(),
    // Ranking
    rankingScope: z.enum(['todos', 'internos', 'externos']).optional(),
    rankingDuration: z.string().optional(),
    // Ruleta
    dailyPrizeLimit: z.number().optional(),
    minSalesRatio: z.number().optional(),
});

const GameConfigSchema = z.object({
    id: z.string(),
    name: z.string(),
    active: z.boolean(),
    settings: GameSettingsSchema,
});
export type GameConfig = z.infer<typeof GameConfigSchema>;

const SaveGamesConfigInputSchema = z.object({
    games: z.array(GameConfigSchema),
});

// --- MOCK DATABASE / STATE ---

let mockGamesConfig: GameConfig[] = [
    { id: "ranking", name: "Ranking Semanal", active: true, settings: { rules: 'Compite para ser el mejor! El ranking se actualiza en tiempo real.', prizes: [], rankingScope: 'todos', rankingDuration: 'semanal' } },
    { id: "bingo", name: "Bingo de Ventas", active: true, settings: { rules: 'Completa 5 retos en línea para un premio, o completa todo el cartón para el gran premio de Bingo.', prizes: [{ for: 'linea', value: '10€' }, { for: 'bingo', value: '50€' }] } },
    { id: "ruleta", name: "Ruleta de la Suerte", active: true, settings: { rules: 'Apuesta a un número. Si aciertas, ¡ganas! Hay un límite de premios diarios y se requiere un buen rendimiento.', prizes: [{ name: 'Bono 50€', probability: '100' }], dailyPrizeLimit: 5, minSalesRatio: 0.8 } },
    { id: "carrera", name: "Carrera de Ventas", active: true, settings: { rules: 'Cada venta te hace avanzar en la pista. ¡Llega a la meta el primero!', prizes: [{ for: '1er Puesto', value: '100€' }, { for: '2º Puesto', value: '50€' }], distance: 50, tiebreaker: 'primero' } },
    { id: "relampago", name: "Venta Relámpago", active: true, settings: { rules: 'Durante la \'Hora Relámpago\', cada venta vale el doble para los rankings y premios.', prizes: [], cron: '0 15 * * 1-5', multiplier: 2 } },
    { id: "mision", name: "Misión Imposible", active: true, settings: { rules: 'Acepta la misión: vende el Producto X en 24h para conseguir una recompensa excepcional.', prizes: [{for: 'recompensa', value: '200€'}] } },
    { id: "objeciones", name: "Caza Objeciones", active: true, settings: { rules: 'Supera las objeciones más comunes y regístralo. ¡Quien más objeciones supere, gana!', prizes: [{for: 'ganador', value: 'Bono Restaurante'}] } },
    { id: "misterio", name: "Premio Misterioso", active: true, settings: { rules: 'Cumple la meta del día para abrir la caja y descubrir tu premio.', prizes: [{name: 'Premio Misterioso', value: 'Vale de comida de 15€'}], } },
    { id: "equipos", name: "Batalla Equipos", active: true, settings: { rules: 'Compite por equipos para ver quién consigue más ventas. ¡El equipo ganador se lleva un premio de equipo!', prizes: [{for: 'equipo_ganador', value: 'Cena para el equipo'}] } },
    { id: "fantasma", name: "Cliente Fantasma", active: true, settings: { rules: 'Un "cliente fantasma" puede llamar en cualquier momento. Si superas la evaluación de calidad, ¡recibirás un premio instantáneo!', prizes: [{for: 'premio', value: '50€ Amazon'}] } },
];


let mockUserGamesState = {
    ranking: {
        data: [
            { rank: 1, name: "Juan Pérez", sales: 152, team: "Interno" },
            { rank: 2, name: "Ana López", sales: 138, team: "Interno" },
            { rank: 3, name: "Carlos García", sales: 121, team: "Externo" },
            { rank: 4, name: "Lucía Martínez", sales: 115, team: "Interno" },
            { rank: 5, name: "Miguel Torres", sales: 98, team: "Externo" },
        ]
    },
    bingo: {
        card: [
            { reto: "Venta Premium", completado: true }, { reto: "3 ventas seguidas", completado: true }, { reto: "Rebate > 50€", completado: false }, { reto: "Venta Cruzada", completado: false }, { reto: "Cliente Recuperado", completado: false },
            { reto: "Upsell de Servicio", completado: true }, { reto: "Ticket > 100€", completado: false }, { reto: "Cliente VIP", completado: false }, { reto: "Venta en Frío", completado: false }, { reto: "Contrato Anual", completado: false },
            { reto: "Venta Rápida (<5min)", completado: false }, { reto: "Superar Objeción Precio", completado: false }, { reto: "Vender Pack Completo", completado: false }, { reto: "Referido Exitoso", completado: false }, { reto: "Finalizar Formación", completado: true },
        ]
    },
    ruleta: {
        spins: 1,
        lastResult: null as number | null,
        prizesGivenToday: 2,
        userSalesRatio: 0.85, // Simulación
    },
    carrera: {
        progress: 30,
        goal: 50,
    },
    misterio: {
        progress: 4,
        goal: 5,
        prize: null as string | null,
    },
    mision: {
        progress: 5,
        goal: 10,
        missionEndTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        active: true,
    },
    objeciones: {
        objections: [
            { id: 1, text: '"Es muy caro"', completed: true },
            { id: 2, text: '"Tengo que pensarlo"', completed: false },
            { id: 3, text: '"No tengo tiempo ahora"', completed: true },
            { id: 4, text: '"Estoy contento con mi proveedor actual"', completed: false },
        ],
        userCount: 5,
    },
    equipos: {
        teamAlpha: { name: 'Equipo Alpha', score: 85 },
        teamBeta: { name: 'Equipo Beta', score: 72 },
    },
    fantasma: {
        status: 'Pendiente de Evaluación',
        lastResult: null,
    },
    lightningSale: {
        active: true,
        endTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    }
};

export type UserGamesState = typeof mockUserGamesState;

// --- FLOWS ---

export async function getGamesConfig(): Promise<GameConfig[]> {
    return getGamesConfigFlow();
}

const getGamesConfigFlow = ai.defineFlow(
    {
        name: 'getGamesConfigFlow',
        outputSchema: z.array(GameConfigSchema),
    },
    async () => {
        // In a real app, you would fetch this from a database.
        return mockGamesConfig;
    }
);


export async function saveGamesConfig(input: z.infer<typeof SaveGamesConfigInputSchema>): Promise<{ success: boolean }> {
    return saveGamesConfigFlow(input);
}

const saveGamesConfigFlow = ai.defineFlow(
    {
        name: 'saveGamesConfigFlow',
        inputSchema: SaveGamesConfigInputSchema,
        outputSchema: z.object({ success: z.boolean() }),
    },
    async ({ games }) => {
        // In a real app, you would save this to a database.
        mockGamesConfig = games;
        console.log("Saved new config:", JSON.stringify(mockGamesConfig, null, 2));
        return { success: true };
    }
);

export async function getUserGamesState(): Promise<{activeGames: GameConfig[], gamesState: UserGamesState}> {
    return getUserGamesStateFlow();
}

const getUserGamesStateFlow = ai.defineFlow({
    name: 'getUserGamesStateFlow',
    outputSchema: z.any(),
}, async () => {
    // In a real app, fetch user-specific state from the DB
    // For now, return the mock state and the active games config
    const activeGames = mockGamesConfig.filter(g => g.active);
    return { 
        activeGames,
        gamesState: mockUserGamesState 
    };
});


const GameActionInputSchema = z.object({
    gameId: z.string(),
    action: z.string(),
    payload: z.any().optional(),
});

const GameActionOutputSchema = z.object({
    title: z.string().optional(),
    message: z.string().optional(),
    newState: z.any().optional(),
});

export async function playGameAction(input: z.infer<typeof GameActionInputSchema>): Promise<z.infer<typeof GameActionOutputSchema>> {
    return playGameActionFlow(input);
}

const playGameActionFlow = ai.defineFlow({
    name: 'playGameActionFlow',
    inputSchema: GameActionInputSchema,
    outputSchema: GameActionOutputSchema,
}, async ({ gameId, action, payload }) => {
    // This is where the core "Game Engine" logic would live.
    // It processes an action and updates the user's state.

    if (gameId === 'bingo' && action === 'mark_cell') {
        const { index } = payload;
        const card = mockUserGamesState.bingo.card;
        if (card[index] && !card[index].completado) {
            card[index].completado = true;

            const numRows = 3;
            const numCols = 5;
            let achievedLine = false;

            // Check rows
            for (let i = 0; i < numRows; i++) {
                if (card.slice(i * numCols, i * numCols + numCols).every(c => c.completado)) {
                    achievedLine = true;
                    break;
                }
            }
            // Check columns
            if (!achievedLine) {
                for (let i = 0; i < numCols; i++) {
                    const column = Array.from({ length: numRows }, (_, j) => card[i + j * numCols]);
                    if (column.every(c => c.completado)) {
                        achievedLine = true;
                        break;
                    }
                }
            }

            const completedCount = card.filter(c => c.completado).length;
            if (completedCount >= 15) {
                 return { title: '¡BINGO!', message: 'Has completado todo el cartón. ¡Revisa tu premio gordo!', newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
            }
            
            if (achievedLine) {
                 return { title: '¡LÍNEA!', message: 'Has completado una línea de 5 retos. ¡A por el bingo!', newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
            }
        }
        return { newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
    }

    if (gameId === 'ruleta' && action === 'spin') {
        if (mockUserGamesState.ruleta.spins <= 0) {
            return { title: 'No te quedan giros', message: 'Consigue más ventas para volver a girar.' };
        }

        mockUserGamesState.ruleta.spins -= 1;
        const winningNumber = Math.floor(Math.random() * 37); // 0-36
        mockUserGamesState.ruleta.lastResult = winningNumber;

        const { bet } = payload;
        const gameConfig = mockGamesConfig.find(g => g.id === 'ruleta');
        const prizeLimit = gameConfig?.settings.dailyPrizeLimit || 0;
        const minSalesRatio = gameConfig?.settings.minSalesRatio || 0;
        const prize = gameConfig?.settings.prizes[0];

        if (bet === winningNumber) {
            if (mockUserGamesState.ruleta.prizesGivenToday >= prizeLimit) {
                return { title: `¡Has acertado el ${winningNumber}!`, message: 'Pero se ha alcanzado el límite de premios por hoy. ¡Mañana habrá más!', newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
            }
            if (mockUserGamesState.ruleta.userSalesRatio < minSalesRatio) {
                 return { title: `¡Has acertado el ${winningNumber}!`, message: `Pero tu ratio de ventas (${mockUserGamesState.ruleta.userSalesRatio}) no alcanza el mínimo de ${minSalesRatio} para premio. ¡Sigue así!`, newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
            }

            mockUserGamesState.ruleta.prizesGivenToday += 1;
            return { title: '¡PREMIO!', message: `¡Ha salido el ${winningNumber}! Has ganado: ${prize?.name || 'un premio especial'}.`, newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
        }

        return { title: `Ha salido el ${winningNumber}`, message: 'Mala suerte. ¡Sigue intentándolo!', newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
    }

    if (gameId === 'carrera' && action === 'simulate_sale') {
        const newProgress = Math.min(mockUserGamesState.carrera.progress + 5, mockUserGamesState.carrera.goal);
        const oldProgress = mockUserGamesState.carrera.progress;
        mockUserGamesState.carrera.progress = newProgress;
        
        if (newProgress >= mockUserGamesState.carrera.goal && oldProgress < mockUserGamesState.carrera.goal) {
             return { title: '¡META!', message: `¡Has llegado a la meta!`, newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
        }

        return { newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
    }
    
    if (gameId === 'misterio' && action === 'simulate_sale') {
        const newProgress = mockUserGamesState.misterio.progress + 1;
        mockUserGamesState.misterio.progress = newProgress;
        const gameConfig = mockGamesConfig.find(g => g.id === 'misterio');
        const prize = gameConfig?.settings.prizes[0];
        
        if (newProgress >= mockUserGamesState.misterio.goal) {
            mockUserGamesState.misterio.prize = prize?.value || 'un premio especial';
            return { title: "¡Premio Desbloqueado!", message: `Has ganado: ${mockUserGamesState.misterio.prize}.`, newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
        }
        return { newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
    }
    
     if (gameId === 'objeciones' && action === 'complete') {
        const { id } = payload;
        const objection = mockUserGamesState.objeciones.objections.find(o => o.id === id);
        if (objection) {
            objection.completed = true;
            mockUserGamesState.objeciones.userCount++;
        }
        return { newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
    }

    if (gameId === 'fantasma' && action === 'evaluate') {
        const success = Math.random() > 0.5;
        mockUserGamesState.fantasma.lastResult = success;
        mockUserGamesState.fantasma.status = success ? 'Superada' : 'No Superada';
        return { title: 'Evaluación Cliente Fantasma', message: success ? '¡Enhorabuena! Has superado la evaluación de calidad.' : 'Llamada de calidad no superada. Se contactará para feedback.', newState: { activeGames: mockGamesConfig.filter(g => g.active), gamesState: mockUserGamesState } };
    }


    return {};
});
