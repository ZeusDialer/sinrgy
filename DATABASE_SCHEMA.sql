-- =================================================================
-- Esquema de Base de Datos para Synergy Sales Hub
-- Diseñado para MS SQL Server, pero con sintaxis mayormente estándar.
-- =================================================================

-- -----------------------------------------------------
-- Tabla: Roles
-- Descripción: Almacena los diferentes roles de usuario en el sistema.
-- -----------------------------------------------------
CREATE TABLE Roles (
    id INT PRIMARY KEY IDENTITY(1,1),
    nombre_rol VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT
);

-- Inserts iniciales para Roles
INSERT INTO Roles (nombre_rol, descripcion) VALUES
('Master', 'Acceso total a todas las funcionalidades del sistema.'),
('Administrador', 'Puede gestionar usuarios y configuraciones, pero no finanzas.'),
('Contabilidad', 'Acceso a los módulos financieros y de facturación.'),
('Comercial Interno', 'Agente de ventas en plantilla.'),
('Comercial Externo', 'Agente de ventas colaborador o freelance.'),
('Cliente', 'Acceso a un portal de cliente (si aplica).');

-- -----------------------------------------------------
-- Tabla: Usuarios
-- Descripción: Almacena la información de los usuarios del sistema.
-- -----------------------------------------------------
CREATE TABLE Usuarios (
    id INT PRIMARY KEY IDENTITY(1,1),
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(50),
    pais VARCHAR(100),
    numero_cuenta VARCHAR(50),
    rol_id INT NOT NULL,
    fecha_alta DATETIME NOT NULL DEFAULT GETDATE(),
    activo BIT NOT NULL DEFAULT 1,
    zeus_user_id VARCHAR(20),
    zeus_extension VARCHAR(20),
    FOREIGN KEY (rol_id) REFERENCES Roles(id)
);

-- -----------------------------------------------------
-- Tabla: Equipos
-- Descripción: Agrupa a los comerciales en equipos de venta.
-- -----------------------------------------------------
CREATE TABLE Equipos (
    id INT PRIMARY KEY IDENTITY(1,1),
    nombre_equipo VARCHAR(100) NOT NULL,
    manager_id INT,
    FOREIGN KEY (manager_id) REFERENCES Usuarios(id)
);

-- -----------------------------------------------------
-- Tabla: EquipoMiembros
-- Descripción: Tabla de unión para la relación muchos a muchos entre Equipos y Usuarios.
-- -----------------------------------------------------
CREATE TABLE EquipoMiembros (
    equipo_id INT NOT NULL,
    usuario_id INT NOT NULL,
    PRIMARY KEY (equipo_id, usuario_id),
    FOREIGN KEY (equipo_id) REFERENCES Equipos(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES Usuarios(id) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- Tabla: Campanas
-- Descripción: Almacena las campañas de venta (ej. Energía Verano, Fibra Pymes).
-- -----------------------------------------------------
CREATE TABLE Campanas (
    id INT PRIMARY KEY IDENTITY(1,1),
    nombre_campana VARCHAR(255) NOT NULL,
    tipo VARCHAR(50) NOT NULL, -- 'Energía', 'Telefonía', 'Cobranzas', etc.
    descripcion TEXT,
    fecha_inicio DATE,
    fecha_fin DATE,
    activa BIT NOT NULL DEFAULT 1
);

-- -----------------------------------------------------
-- Tabla: Productos
-- Descripción: Almacena los productos o servicios que se pueden vender.
-- -----------------------------------------------------
CREATE TABLE Productos (
    id INT PRIMARY KEY IDENTITY(1,1),
    nombre_producto VARCHAR(255) NOT NULL,
    tipo_producto VARCHAR(50), -- 'Luz', 'Gas', 'Fibra', 'Móvil', 'Servicio'
    precio_venta DECIMAL(10, 2) NOT NULL,
    descripcion TEXT
);

-- -----------------------------------------------------
-- Tabla: CampanaProductos
-- Descripción: Tabla de unión para asociar productos a campañas.
-- -----------------------------------------------------
CREATE TABLE CampanaProductos (
    campana_id INT NOT NULL,
    producto_id INT NOT NULL,
    PRIMARY KEY (campana_id, producto_id),
    FOREIGN KEY (campana_id) REFERENCES Campanas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES Productos(id) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- Tabla: ProductoComisiones
-- Descripción: Define las comisiones para cada producto.
-- -----------------------------------------------------
CREATE TABLE ProductoComisiones (
    id INT PRIMARY KEY IDENTITY(1,1),
    producto_id INT NOT NULL,
    comision_empresa DECIMAL(10, 2) DEFAULT 0,
    comision_agente DECIMAL(10, 2) DEFAULT 0,
    comision_externo DECIMAL(10, 2) DEFAULT 0,
    FOREIGN KEY (producto_id) REFERENCES Productos(id) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- Tabla: ProductoClawbackTramos
-- Descripción: Define los tramos del clawback para un producto.
-- -----------------------------------------------------
CREATE TABLE ProductoClawbackTramos (
    id INT PRIMARY KEY IDENTITY(1,1),
    producto_id INT NOT NULL,
    hasta_meses INT NOT NULL,
    porcentaje_penalizacion INT NOT NULL, -- Ej: 100 para 100%
    FOREIGN KEY (producto_id) REFERENCES Productos(id) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- Tabla: ProductoRenovaciones
-- Descripción: Define las condiciones de renovación para un producto.
-- -----------------------------------------------------
CREATE TABLE ProductoRenovaciones (
    id INT PRIMARY KEY IDENTITY(1,1),
    producto_id INT NOT NULL,
    habilitado BIT NOT NULL DEFAULT 0,
    meses_validez INT,
    comision_renovacion DECIMAL(10, 2),
    FOREIGN KEY (producto_id) REFERENCES Productos(id) ON DELETE CASCADE
);


-- -----------------------------------------------------
-- Tabla: Clientes
-- Descripción: Almacena los datos de los clientes finales.
-- -----------------------------------------------------
CREATE TABLE Clientes (
    id INT PRIMARY KEY IDENTITY(1,1),
    nombre_cliente VARCHAR(255) NOT NULL,
    dni_cif VARCHAR(50) UNIQUE,
    email VARCHAR(255),
    telefono VARCHAR(50)
);

-- -----------------------------------------------------
-- Tabla: Ventas
-- Descripción: Registra cada venta o contrato realizado.
-- -----------------------------------------------------
CREATE TABLE Ventas (
    id INT PRIMARY KEY IDENTITY(1,1),
    id_contrato VARCHAR(100) UNIQUE,
    cliente_id INT NOT NULL,
    usuario_id INT NOT NULL, -- El agente que realizó la venta
    campana_id INT NOT NULL,
    fecha_venta DATETIME NOT NULL DEFAULT GETDATE(),
    estado VARCHAR(50) NOT NULL, -- 'Activa', 'Pendiente', 'Cancelada', 'Promesa de Pago'
    importe_pago DECIMAL(10, 2), -- Para campañas de cobranzas
    comentarios TEXT,
    FOREIGN KEY (cliente_id) REFERENCES Clientes(id),
    FOREIGN KEY (usuario_id) REFERENCES Usuarios(id),
    FOREIGN KEY (campana_id) REFERENCES Campanas(id)
);

-- -----------------------------------------------------
-- Tabla: VentaProductos
-- Descripción: Asocia los productos vendidos en una venta.
-- -----------------------------------------------------
CREATE TABLE VentaProductos (
    venta_id INT NOT NULL,
    producto_id INT NOT NULL,
    PRIMARY KEY (venta_id, producto_id),
    FOREIGN KEY (venta_id) REFERENCES Ventas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES Productos(id)
);

-- -----------------------------------------------------
-- Tabla: VentaDatosDinamicos
-- Descripción: Almacena los campos personalizados de cada campaña para una venta.
-- -----------------------------------------------------
CREATE TABLE VentaDatosDinamicos (
    id INT PRIMARY KEY IDENTITY(1,1),
    venta_id INT NOT NULL,
    nombre_campo VARCHAR(100) NOT NULL,
    valor_campo TEXT,
    FOREIGN KEY (venta_id) REFERENCES Ventas(id) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- Tabla: Clawbacks
-- Descripción: Registra los eventos de clawback.
-- -----------------------------------------------------
CREATE TABLE Clawbacks (
    id INT PRIMARY KEY IDENTITY(1,1),
    venta_id INT NOT NULL,
    fecha_baja DATE NOT NULL,
    motivo TEXT,
    importe_clawback DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES Ventas(id)
);

-- -----------------------------------------------------
-- Tabla: LeadsReciclados
-- Descripción: Historial de leads que han sido enviados a reciclaje.
-- -----------------------------------------------------
CREATE TABLE LeadsReciclados (
    id INT PRIMARY KEY IDENTITY(1,1),
    zeus_lead_id INT NOT NULL,
    venta_original_id INT, -- Opcional, si viene de una venta con clawback
    fecha_reciclaje DATETIME NOT NULL DEFAULT GETDATE(),
    motivo VARCHAR(50) NOT NULL, -- 'CLAWBACK' o 'RENEWAL'
    agente_asignado_id INT,
    FOREIGN KEY (venta_original_id) REFERENCES Ventas(id),
    FOREIGN KEY (agente_asignado_id) REFERENCES Usuarios(id)
);

-- -----------------------------------------------------
-- Tabla: Comisiones
-- Descripción: Registra las comisiones generadas por cada venta.
-- -----------------------------------------------------
CREATE TABLE Comisiones (
    id INT PRIMARY KEY IDENTITY(1,1),
    venta_id INT NOT NULL,
    usuario_id INT NOT NULL,
    tipo_comision VARCHAR(50) NOT NULL, -- 'Agente', 'Empresa', 'Externo'
    importe DECIMAL(10, 2) NOT NULL,
    fecha_generacion DATE NOT NULL,
    pagada BIT NOT NULL DEFAULT 0,
    FOREIGN KEY (venta_id) REFERENCES Ventas(id),
    FOREIGN KEY (usuario_id) REFERENCES Usuarios(id)
);

-- -----------------------------------------------------
-- Tabla: Tareas
-- Descripción: Tareas asignadas a los usuarios.
-- -----------------------------------------------------
CREATE TABLE Tareas (
    id INT PRIMARY KEY IDENTITY(1,1),
    descripcion TEXT NOT NULL,
    usuario_asignado_id INT NOT NULL,
    creador_id INT,
    fecha_vencimiento DATE,
    prioridad VARCHAR(20), -- 'Alta', 'Media', 'Baja'
    completada BIT NOT NULL DEFAULT 0,
    FOREIGN KEY (usuario_asignado_id) REFERENCES Usuarios(id),
    FOREIGN KEY (creador_id) REFERENCES Usuarios(id)
);

-- -----------------------------------------------------
-- Tabla: Mensajes
-- Descripción: Sistema de mensajería interna.
-- -----------------------------------------------------
CREATE TABLE Mensajes (
    id INT PRIMARY KEY IDENTITY(1,1),
    remitente_id INT NOT NULL,
    asunto VARCHAR(255),
    cuerpo TEXT,
    fecha_envio DATETIME NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (remitente_id) REFERENCES Usuarios(id)
);

CREATE TABLE MensajeDestinatarios (
    mensaje_id INT NOT NULL,
    destinatario_id INT NOT NULL,
    leido BIT NOT NULL DEFAULT 0,
    fecha_leido DATETIME,
    PRIMARY KEY (mensaje_id, destinatario_id),
    FOREIGN KEY (mensaje_id) REFERENCES Mensajes(id) ON DELETE CASCADE,
    FOREIGN KEY (destinatario_id) REFERENCES Usuarios(id) ON DELETE CASCADE
);
