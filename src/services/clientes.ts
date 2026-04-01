
export interface Cliente {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  avatar?: string;
}

let clientesMock: Cliente[] = [
    { id: "cli-001", name: "Empresa ABC", contact: "Ana García", email: "ana.garcia@empresaabc.com", phone: "+34 912 345 678", avatar: "https://placehold.co/100x100.png" },
    { id: "cli-002", name: "Restaurante XYZ", contact: "Carlos Ruiz", email: "carlos.ruiz@restxyz.es", phone: "+34 934 567 890", avatar: "https://placehold.co/100x100.png" },
];

export async function getClientes(): Promise<Cliente[]> {
  return new Promise(resolve => setTimeout(() => resolve([...clientesMock]), 300));
}

export async function createClient(clientData: Omit<Cliente, 'id'>): Promise<Cliente> {
    const existingClient = clientesMock.find(c => c.email === clientData.email && c.email);
    if(existingClient) {
        console.log("Cliente ya existe, devolviendo existente:", existingClient);
        return new Promise(resolve => setTimeout(() => resolve(existingClient), 100));
    }
    
    const newClient: Cliente = {
        id: `cli-${Date.now()}`,
        ...clientData,
        avatar: clientData.avatar || `https://placehold.co/100x100.png`
    };
    clientesMock.push(newClient);
    console.log("✅ Nuevo cliente creado:", newClient);
    return new Promise(resolve => setTimeout(() => resolve(newClient), 500));
}

export async function updateClient(id: string, updatedData: Partial<Cliente>): Promise<Cliente | null> {
    let updatedClient: Cliente | null = null;
    clientesMock = clientesMock.map(c => {
        if (c.id === id) {
            updatedClient = { ...c, ...updatedData };
            return updatedClient;
        }
        return c;
    });
    console.log(`✅ Cliente ${id} actualizado`);
    return new Promise(resolve => setTimeout(() => resolve(updatedClient), 200));
}
