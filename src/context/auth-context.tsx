

"use client";

import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { WIDGET_CATALOG } from '@/app/dashboard/personalizado/widget-catalog';

type User = {
  email: string;
  name: string;
  username: string;
};

export const ALL_WIDGETS = WIDGET_CATALOG;
type WidgetId = typeof WIDGET_CATALOG[number]['id'];

// --- Permissions ---
const initialMenuPermissions: Record<string, { active: boolean, menus: string[] }> = {
    "Super Admin": { active: true, menus: [
        // Super Admin
        'super-admin-dashboard', 'super-admin-clientes', 'super-admin-marketing', 'super-admin-marketing-orchestrator', 'super-admin-marketing-pipeline', 'super-admin-facturacion', 'super-admin-contabilidad', 'super-admin-analisis', 'super-admin-configuracion', 'super-admin-roles', 'super-admin-soporte', 'ajustes-roles',
        // Master
        'dashboard', 'dashboard-personalizado', 'perfil', 'backoffice', 'ventas', 'gamificacion', 'rrhh', 'rrhh-panel', 'rrhh-crear-usuario', 'rrhh-nominas', 'rrhh-reclutamiento', 'rrhh-lms', 'rrhh-lms-automatizacion', 'rrhh-gestion-documentos', 'rrhh-amonestaciones', 'marketing', 'marketing-creador-webs', 'gestion', 'ventas-clientes', 'gestion-campanas', 'gestion-productos', 'gestion-proveedores', 'gestion-clientes', 'gestion-equipos', 'gestion-ventas', 'logistica', 'gestion-pedidos', 'gestion-inventario', 'gestion-envios', 'gestion-devoluciones', 'operaciones-calidad', 'gestion-ofertas', 'gestion-control', 'gestion-dnc', 'gestion-reciclaje', 'gestion-gamificacion', 'financiero', 'gestion-facturacion', 'gestion-liquidaciones', 'gestion-pagos-externos', 'gestion-pagos-servicios', 'gestion-contabilidad', 'ajustes', 'ajustes-empresa', 'ajustes-personalizar-marca', 'ajustes-idioma', 'ajustes-zeus', 'ajustes-voss', 'ajustes-firma', 'ajustes-gestion-documentos', 'ajustes-document-designer', 'ajustes-ia', 'ajustes-code-editor', 'ajustes-restaurar', 'soporte'
    ] }, 
    "Marketing": { active: true, menus: ['super-admin-dashboard', 'super-admin-marketing', 'super-admin-marketing-orchestrator', 'super-admin-marketing-pipeline', 'super-admin-marketing-captacion', 'ajustes-document-designer', 'ajustes-gestion-documentos', 'super-admin-configuracion'] },
    "Soporte N1 (Junior)": { active: true, menus: ['super-admin-clientes', 'super-admin-soporte'] },
    "Soporte N2 (Senior)": { active: true, menus: ['super-admin-clientes', 'super-admin-soporte', 'super-admin-configuracion', 'support-server-management'] },
    "Soporte N3 (Experto)": { active: true, menus: ['super-admin-clientes', 'super-admin-soporte', 'super-admin-configuracion', 'ajustes', 'ajustes-code-editor', 'ajustes-zeus', 'ajustes-restaurar', 'support-server-management'] },
    "Contabilidad": { active: true, menus: ['super-admin-dashboard', 'super-admin-facturacion', 'super-admin-contabilidad', 'super-admin-configuracion'] },
    "Master": { active: true, menus: ['dashboard', 'dashboard-personalizado', 'perfil', 'backoffice', 'ventas', 'gamificacion', 'rrhh', 'rrhh-panel', 'rrhh-crear-usuario', 'rrhh-nominas', 'rrhh-reclutamiento', 'rrhh-lms', 'rrhh-lms-automatizacion', 'rrhh-gestion-documentos', 'rrhh-amonestaciones', 'marketing', 'marketing-creador-webs', 'gestion', 'ventas-clientes', 'gestion-campanas', 'gestion-productos', 'gestion-proveedores', 'gestion-clientes', 'gestion-equipos', 'gestion-ventas', 'logistica', 'gestion-pedidos', 'gestion-inventario', 'gestion-envios', 'gestion-devoluciones', 'operaciones-calidad', 'gestion-ofertas', 'gestion-control', 'gestion-dnc', 'gestion-reciclaje', 'gestion-gamificacion', 'financiero', 'gestion-facturacion', 'gestion-liquidaciones', 'gestion-pagos-externos', 'gestion-pagos-servicios', 'gestion-contabilidad', 'ajustes', 'ajustes-empresa', 'ajustes-personalizar-marca', 'ajustes-idioma', 'ajustes-zeus', 'ajustes-voss', 'ajustes-firma', 'ajustes-roles', 'ajustes-gestion-documentos', 'ajustes-document-designer', 'ajustes-ia', 'ajustes-code-editor', 'ajustes-restaurar', 'soporte'] },
    "Coordinador": { active: true, menus: ['dashboard', 'perfil', 'backoffice', 'ventas', 'gamificacion', 'rrhh', 'rrhh-panel', 'rrhh-reclutamiento', 'ajustes', 'ajustes-idioma', 'soporte'] },
    "Financiero": { active: true, menus: ['dashboard', 'perfil', 'gestion', 'financiero', 'gestion-facturacion', 'gestion-liquidaciones', 'gestion-pagos-externos', 'gestion-pagos-servicios', 'gestion-contabilidad', 'ajustes', 'ajustes-idioma', 'soporte'] },
    "Responsable de RRHH": { active: true, menus: ['dashboard', 'perfil', 'rrhh', 'rrhh-panel', 'rrhh-nominas', 'rrhh-reclutamiento', 'rrhh-lms', 'rrhh-lms-automatizacion', 'rrhh-gestion-documentos', 'rrhh-amonestaciones', 'gestion', 'gestion-equipos', 'ajustes', 'ajustes-idioma', 'ajustes-gestion-documentos'] },
    "RRHH": { active: true, menus: ['dashboard', 'perfil', 'rrhh', 'rrhh-panel', 'rrhh-nominas', 'rrhh-reclutamiento', 'rrhh-lms', 'rrhh-lms-automatizacion', 'rrhh-gestion-documentos', 'rrhh-amonestaciones', 'ajustes', 'ajustes-idioma', 'soporte'] },
    "Backoffice": { active: true, menus: ['dashboard', 'perfil', 'backoffice', 'ajustes', 'ajustes-idioma', 'soporte'] },
    "Comercial Interno": { active: true, menus: ['dashboard-personalizado', 'perfil', 'ventas', 'gamificacion', 'comercial-panel', 'ajustes', 'ajustes-idioma', 'soporte'] },
    "Comercial Externo": { active: true, menus: ['dashboard-personalizado', 'perfil', 'ventas', 'gamificacion', 'comercial-panel', 'ajustes', 'ajustes-idioma', 'soporte'] },
    "Vendedor en Pruebas": { active: true, menus: ['perfil', 'comercial-panel', 'ajustes', 'ajustes-idioma'] },
    "Reclutador": { active: true, menus: ['rrhh', 'rrhh-reclutamiento', 'rrhh-lms', 'rrhh-lms-automatizacion', 'ajustes', 'ajustes-idioma'] },
    "Cliente": { active: true, menus: [] },
    "Proveedor CRM": { active: true, menus: [] },
    "Proveedor Synergy": { active: true, menus: ['proveedor-synergy-dashboard', 'proveedor-synergy-campanas', 'proveedor-synergy-liquidaciones', 'proveedor-synergy-ajustes-api'] },
};

const allWidgetIds = ALL_WIDGETS.map(w => w.id as WidgetId);
const economicWidgetIds = ALL_WIDGETS.filter(w => w.isEconomic).map(w => w.id as WidgetId);
const nonEconomicWidgetIds = ALL_WIDGETS.filter(w => !w.isEconomic).map(w => w.id as WidgetId);

const initialWidgetPermissions: Record<string, WidgetId[]> = {
    "Super Admin": allWidgetIds,
    "Marketing": [],
    "Soporte N1 (Junior)": [],
    "Soporte N2 (Senior)": [],
    "Soporte N3 (Experto)": [],
    "Contabilidad": allWidgetIds,
    "Master": allWidgetIds,
    "Coordinador": allWidgetIds,
    "Financiero": allWidgetIds,
    "Responsable de RRHH": nonEconomicWidgetIds,
    "RRHH": nonEconomicWidgetIds,
    "Backoffice": nonEconomicWidgetIds,
    "Comercial Interno": nonEconomicWidgetIds,
    "Comercial Externo": nonEconomicWidgetIds,
    "Vendedor en Pruebas": [],
    "Reclutador": [],
    "Cliente": [],
    "Proveedor CRM": [],
    "Proveedor Synergy": [],
};
// --- End Permissions ---


type AuthContextType = {
  isAuthenticated: boolean;
  userRoles: string[];
  currentRole: string;
  setCurrentRole: (role: string) => void;
  user: User | null;
  login: (userData: User, role?: string) => void;
  logout: () => void;
  loading: boolean;
  hasPermission: (permission: string) => boolean;
  // Menu Permissions
  menuPermissions: string[];
  allMenuPermissions: typeof initialMenuPermissions;
  setAllMenuPermissions: React.Dispatch<React.SetStateAction<typeof initialMenuPermissions>>;
  // Widget Permissions
  widgetPermissions: WidgetId[];
  allWidgetPermissions: typeof initialWidgetPermissions;
  setAllWidgetPermissions: React.Dispatch<React.SetStateAction<typeof initialWidgetPermissions>>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- Mock Users for Role Switching ---
const mockUsers: { [key: string]: User } = {
    'Super Admin': { username: 'superadmin', name: 'Super Administrador', email: 'super@synergy.com'},
    'Marketing': { username: 'marketingadmin', name: 'Jefe de Marketing', email: 'marketing@synergy.com'},
    'Soporte N1 (Junior)': { username: 'soporte_n1', name: 'Agente Soporte N1', email: 'soporte.n1@synergy.com'},
    'Soporte N2 (Senior)': { username: 'soporte_n2', name: 'Agente Soporte N2', email: 'soporte.n2@synergy.com'},
    'Soporte N3 (Experto)': { username: 'soporte_n3', name: 'Agente Soporte N3', email: 'soporte.n3@synergy.com'},
    'Contabilidad': { username: 'contabilidad', name: 'Ana Contable', email: 'contabilidad@synergy.com'},
    'Master': { username: 'admin', name: 'Master User', email: 'master@example.com' },
    'Coordinador': { username: 'coordinador', name: 'Laura García', email: 'laura.garcia@example.com' },
    'Comercial Interno': { username: 'user', name: 'Juan Pérez', email: 'juan.perez@example.com' },
    'Comercial Externo': { username: 'externo', name: 'Sofía Rojas', email: 'sofia.rojas@externo.com' },
    'Vendedor en Pruebas': { username: 'candidato-2', name: 'Luis Fernández (En Pruebas)', email: 'luis.fernandez@email.com' },
    'Proveedor CRM': { username: 'proveedorcrm', name: 'Proveedor CRM Externo', email: 'contacto@proveedorcrm.com' },
    'Proveedor Synergy': { username: 'proveedorsynergy', name: 'Proveedor Integrado Synergy', email: 'partner@proveedorsynergy.com' },
    'Cliente': { username: 'cliente', name: 'Cliente Final S.L.', email: 'info@clientefinal.com' },
    'Backoffice': { username: 'backoffice', name: 'Equipo Backoffice', email: 'backoffice@example.com' },
    'Financiero': { username: 'financiero', name: 'Director Financiero', email: 'financiero@example.com' },
    'Responsable de RRHH': { username: 'responsable_rrhh', name: 'Laura de RRHH', email: 'laura.rrhh@example.com' },
    'Reclutador': { username: 'reclutador', name: 'Ana de RRHH', email: 'ana.rrhh@example.com' },
};

const rolesByUser: { [key: string]: string[] } = {
    'superadmin': ["Super Admin", "Marketing", "Soporte N1 (Junior)", "Soporte N2 (Senior)", "Soporte N3 (Experto)", "Contabilidad", "Master"],
    'marketingadmin': ["Marketing"],
    'soporte_n1': ["Soporte N1 (Junior)"],
    'soporte_n2': ["Soporte N2 (Senior)"],
    'soporte_n3': ["Soporte N3 (Experto)"],
    'contabilidad': ["Contabilidad"],
    'admin': ["Master", "Financiero", "Reclutador", "Responsable de RRHH", "Coordinador"],
    'coordinador': ["Coordinador", "Comercial Interno"],
    'proveedorcrm': ["Proveedor CRM"],
    'proveedorsynergy': ["Proveedor Synergy"],
    'user': ["Comercial Interno"],
    'externo': ["Comercial Externo"],
    'candidato-2': ["Vendedor en Pruebas"],
    'cliente': ["Cliente"],
    'backoffice': ["Backoffice"],
    'financiero': ["Financiero"],
    'responsable_rrhh': ["Responsable de RRHH"],
    'reclutador': ["Reclutador"],
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [currentRole, setCurrentRole] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allMenuPermissions, setAllMenuPermissions] = useState(initialMenuPermissions);
  const [allWidgetPermissions, setAllWidgetPermissions] = useState(initialWidgetPermissions);
  
  const router = useRouter();

  const menuPermissions = allMenuPermissions[currentRole]?.menus || [];
  const widgetPermissions = allWidgetPermissions[currentRole] || [];

  const hasPermission = useCallback((permission: string) => {
    return menuPermissions.includes(permission);
  }, [menuPermissions]);


  const login = useCallback((userData: User, role?: string) => {
    const roles = rolesByUser[userData.username] || [];
    const targetRole = role || roles[0] || '';
    
    setUser(userData);
    setUserRoles(roles);
    setCurrentRole(targetRole);
    setIsAuthenticated(true);

    sessionStorage.setItem('synergy-user', JSON.stringify(userData));
    sessionStorage.setItem('synergy-role', targetRole);
  }, []);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('synergy-user');
    const storedRole = sessionStorage.getItem('synergy-role');

    if (storedUser && storedRole) {
        const parsedUser = JSON.parse(storedUser);
        login(parsedUser, storedRole);
    }
    setLoading(false);
  }, [login]);
  
  const switchUserAndRole = (role: string) => {
      let userToSet: User | null = mockUsers[role] || null;
      if (userToSet) {
          login(userToSet, role);
      }
  };
  
  const logout = () => {
    sessionStorage.removeItem('synergy-user');
    sessionStorage.removeItem('synergy-role');
    setUser(null);
    setUserRoles([]);
    setCurrentRole('');
    setIsAuthenticated(false);
    router.push('/login');
  };
  
  if (loading) {
      return null;
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, userRoles: Object.keys(mockUsers), currentRole, setCurrentRole: switchUserAndRole, user, login, logout, loading, menuPermissions, allMenuPermissions, setAllMenuPermissions, widgetPermissions, allWidgetPermissions, setAllWidgetPermissions, hasPermission }}>
        {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
