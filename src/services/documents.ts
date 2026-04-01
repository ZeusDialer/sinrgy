
"use client";

// --- TIPOS DE DATOS ---

export type DisciplinaryRule = {
    faults: number;
    type: 'Leve' | 'Grave' | 'Despido';
    consequence: 'Amonestación Grave' | 'Despido';
};

export type CountryDisciplineLogic = {
    country: string;
    rules: DisciplinaryRule[];
};

export type DocumentTemplate = {
    id: string;
    name: string;
    type: 'Amonestación Leve' | 'Amonestación Grave' | 'Contrato' | 'Otro';
    content: string; // Contenido con variables como {{nombre_empleado}}
};

export type Amonestacion = {
    id: string;
    employeeId: number;
    date: string;
    type: 'Leve' | 'Grave';
    reason: string;
    templateUsed: string;
    signed: boolean;
};

export type SentDocument = {
  id: string;
  employeeName: string;
  companyName: string; // Nuevo campo
  templateUsed: string;
  date: string;
  signed: boolean;
};

// --- MOCK DATA ---

const mockEmployees = [
    { id: 1, name: 'Juan Pérez', country: 'España', company: 'Synergy Sales Hub S.L.' },
    { id: 2, name: 'Ana López', country: 'Colombia', company: 'Ventas Telefónicas Express' },
    { id: 3, name: 'Carlos García', country: 'México', company: 'Telemarketing Global' },
];

let mockDocumentTemplates: DocumentTemplate[] = [
    { 
        id: 'tpl-amon-leve-es', 
        name: 'Amonestación Leve (España)', 
        type: 'Amonestación Leve', 
        content: `
Estimado/a {{nombre_empleado}},

Nos dirigimos a usted para comunicarle que con fecha {{fecha_actual}} se ha observado un incumplimiento de sus obligaciones laborales consistente en: {{motivo_falta}}.

Esta acción constituye una falta leve según lo estipulado en el convenio colectivo aplicable. Le instamos a corregir su conducta de inmediato para evitar la reiteración de estos hechos.

Le recordamos que la acumulación de faltas leves puede derivar en sanciones de mayor gravedad.

Atentamente,
El Departamento de RRHH` 
    },
    { 
        id: 'tpl-amon-grave-es', 
        name: 'Amonestación Grave (España)', 
        type: 'Amonestación Grave', 
        content: `Estimado/a {{nombre_empleado}},\n\nPor la presente, le comunicamos que ha incurrido en una falta grave consistente en: {{motivo_falta}}, debido a la acumulación de tres faltas leves.\n\nEsta situación es inaceptable y le advertimos que una futura reincidencia podría acarrear las máximas sanciones, incluido el despido disciplinario.\n\nAtentamente,\nRRHH` 
    },
    { 
        id: 'tpl-memo-co', 
        name: 'Memorando (Colombia)', 
        type: 'Amonestación Leve', 
        content: `Señor/a {{nombre_empleado}},\n\nReciba un cordial saludo. El motivo de la presente es hacerle un llamado de atención por la siguiente situación: {{motivo_falta}}.\n\nEsperamos que tome los correctivos necesarios. Le recordamos que la acumulación de memorandos puede dar lugar a la terminación del contrato de trabajo.\n\nCordialmente,\nGerencia`
    },
];

let mockAmonestaciones: Amonestacion[] = [
    { id: 'amon-1', employeeId: 1, date: '2024-08-10', type: 'Leve', reason: 'Retraso injustificado.', templateUsed: 'Amonestación Leve (España)', signed: true },
    { id: 'amon-2', employeeId: 2, date: '2024-08-15', type: 'Leve', reason: 'Incumplimiento de objetivos mínimos.', templateUsed: 'Memorando (Colombia)', signed: false },
    { id: 'amon-3', employeeId: 3, date: '2024-08-18', type: 'Grave', reason: 'Acumulación de faltas.', templateUsed: 'Amonestación Grave (España)', signed: true },

];

const countryLogic: CountryDisciplineLogic[] = [
    { country: 'España', rules: [{ faults: 3, type: 'Leve', consequence: 'Amonestación Grave' }, { faults: 3, type: 'Grave', consequence: 'Despido' }] },
    { country: 'Colombia', rules: [{ faults: 3, type: 'Leve', consequence: 'Despido' }] }, // Simplificado, un memorando es una falta leve
    { country: 'México', rules: [{ faults: 3, type: 'Leve', consequence: 'Amonestación Grave' }] },
];


// --- SERVICE FUNCTIONS ---

export async function getDocumentTemplates(): Promise<DocumentTemplate[]> {
    return new Promise(resolve => setTimeout(() => resolve([...mockDocumentTemplates]), 200));
}

export async function saveDocumentTemplate(template: Omit<DocumentTemplate, 'id'>): Promise<DocumentTemplate> {
    const newTemplate = { ...template, id: `tpl-${Date.now()}` };
    mockDocumentTemplates.push(newTemplate);
    return new Promise(resolve => setTimeout(() => resolve(newTemplate), 300));
}

export async function updateDocumentTemplate(id: string, data: Partial<DocumentTemplate>): Promise<DocumentTemplate | null> {
    let updatedTemplate: DocumentTemplate | null = null;
    mockDocumentTemplates = mockDocumentTemplates.map(t => {
        if(t.id === id) {
            updatedTemplate = { ...t, ...data };
            return updatedTemplate;
        }
        return t;
    });
    return new Promise(resolve => setTimeout(() => resolve(updatedTemplate), 300));
}


export async function getEmployees(): Promise<any[]> {
    return new Promise(resolve => setTimeout(() => resolve(mockEmployees), 200));
}

export async function getAmonestaciones(): Promise<Amonestacion[]> {
    return new Promise(resolve => setTimeout(() => resolve([...mockAmonestaciones]), 200));
}

export async function createAmonestacion(data: Omit<Amonestacion, 'id' | 'signed'>): Promise<Amonestacion> {
    const newAmonestacion = { ...data, id: `amon-${Date.now()}`, signed: false };
    mockAmonestaciones.push(newAmonestacion);
    return new Promise(resolve => setTimeout(() => resolve(newAmonestacion), 300));
}

export async function getCountryLogic(country: string): Promise<CountryDisciplineLogic | null> {
    const logic = countryLogic.find(c => c.country === country);
    return new Promise(resolve => setTimeout(() => resolve(logic || null), 100));
}

export async function getSentDocuments(): Promise<SentDocument[]> {
    // This is a mock function that transforms Amonestaciones into a generic SentDocument
    const sentDocs: SentDocument[] = mockAmonestaciones.map(a => {
        const employee = mockEmployees.find(e => e.id === a.employeeId);
        return {
            id: a.id,
            employeeName: employee?.name || 'Desconocido',
            companyName: employee?.company || 'N/A', // Añadir la empresa
            templateUsed: a.templateUsed,
            date: a.date,
            signed: a.signed,
        }
    });
    return new Promise(resolve => setTimeout(() => resolve(sentDocs), 200));
}
