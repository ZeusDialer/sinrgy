# Visión General de la Arquitectura Técnica y Funcional

## 1. Introducción y Filosofía: Plataforma SaaS Multi-Tenant

Este documento proporciona una visión consolidada de la arquitectura de la plataforma Synergy Sales Hub. El sistema está diseñado desde su núcleo como una solución **SaaS (Software as a Service) Multi-Tenant**, lo que permite que múltiples empresas cliente operen en un entorno seguro y aislado, mientras la administración central mantiene el control global.

La filosofía principal es la siguiente:
- **Aislamiento por Tenant**: Cada empresa cliente (a la que llamamos **Master**) tiene su propio espacio de trabajo, con sus usuarios, campañas y datos completamente aislados de los demás clientes.
- **Gestión Centralizada (Super Admin)**: Existe un rol de "Super Admin" que tiene una visión global de todos los tenants, permitiendo la gestión de clientes, la supervisión del rendimiento general y, crucialmente, la **facturación automatizada** basada en el uso de la plataforma (número de usuarios, consumo de tokens de IA, etc.).
- **Proveedores de Campañas (Synergy Providers)**: Son socios estratégicos que pueden publicar sus campañas en un marketplace interno. Su principal ventaja es la capacidad de **automatizar la actualización de estados y liquidaciones** a través de API, eliminando la necesidad de que los Masters carguen ficheros de Excel.
- **Integración con Zeus (Vicidial)**: A nivel operativo para cada tenant, la plataforma sigue un modelo **"Zeus-first"**, donde Zeus es el motor de marcación y la interfaz de Synergy se integra para potenciar la experiencia de venta.

Para un desglose detallado de cómo se implementa el modelo multi-tenant, la facturación y el aislamiento de datos, consulta el siguiente documento:
- **`MULTI_TENANT_ARCHITECTURE.md`**

---

## 2. Arquitectura General de Componentes

```mermaid
graph TD
    subgraph "Plataforma Synergy Global"
        SuperAdmin[Panel de Super Admin]
        BillingAPI[API de Facturación y Métricas]
        CentralDB[(Base de Datos Centralizada)]
    end

    subgraph "Tenant A (Cliente Master A)"
        A_CRM[CRM Cliente A]
        A_Zeus[Zeus Cliente A]
    end
    
    subgraph "Tenant B (Cliente Master B)"
        B_CRM[CRM Cliente B]
        B_Zeus[Zeus Cliente B]
    end

    subgraph "Marketplace (Proveedores Externos)"
        SynergyProvider[Proveedor de Campañas Synergy]
    end

    SuperAdmin -- "Solicita Informe de Uso" --> BillingAPI
    BillingAPI -- "Consulta de Métricas" --> CentralDB

    A_CRM -- "Crea/Gestiona Usuarios" --> CentralDB
    B_CRM -- "Crea/Gestiona Usuarios" --> CentralDB
    
    A_Zeus -- "Flujo de Llamadas" --> A_CRM
    B_Zeus -- "Flujo de Llamadas" --> B_CRM
    
    SynergyProvider -- "Publica Campaña y API" --> CentralDB
    A_CRM -- "Consume Campaña del Marketplace" --> SynergyProvider

    style CentralDB fill:#f9f,stroke:#333,stroke-width:2px
    style BillingAPI fill:#ccf,stroke:#333,stroke-width:2px
    style SynergyProvider fill:#d2ffd2,stroke:#333
```

- **Plataforma Synergy Global**:
    - **Panel de Super Admin**: Tu interfaz para gestionar clientes (Masters), ver métricas globales y ejecutar la facturación.
    - **API de Facturación y Métricas**: Un servicio interno que calcula el uso de la plataforma por cada cliente.
    - **Base de Datos Centralizada**: Almacena los datos de todos los tenants y sus usuarios, garantizando el aislamiento con un `tenant_id`.

- **Tenant (Cliente Master)**: Cada uno de tus clientes.
    - **CRM Cliente**: La instancia de Synergy Sales Hub que tu cliente utiliza.
    - **Zeus Cliente**: La instancia de Vicidial de tu cliente, integrada con su CRM.

- **Proveedor Synergy**: Un socio que ofrece campañas automatizadas en el marketplace.

---

## 3. Ciclo de Vida y Flujo de Datos

1.  **Alta de Cliente (Tenant)**:
    - El **Super Admin** registra una nueva empresa cliente en su panel, creando un nuevo registro en la tabla `Tenants`.
    - Se le asigna un `tenantId` único y se crea su primer usuario `Master`.

2.  **Uso por parte del Cliente**:
    - El **Master** del cliente accede a su CRM y crea a sus propios usuarios (coordinadores, vendedores).
    - Cada usuario nuevo se guarda en la tabla `Users` de la Base de Datos Central con el `tenantId` de esa empresa.

3.  **Operación Diaria (Flujo Zeus-first)**:
    - Los **vendedores** del cliente trabajan desde su instancia de Zeus.
    - Si la campaña es propia, el **Master** gestiona los estados de las ventas manualmente (ej. subiendo un Excel).
    - Si la campaña es de un **Proveedor Synergy**, las actualizaciones de estado y las liquidaciones se realizan **automáticamente vía API**.

4.  **Proceso de Facturación (Automatizado)**:
    - Al final del período (ej. fin de mes), el **Super Admin**, desde su panel, ejecuta el proceso de facturación.
    - El panel llama a la **API de Facturación**, que cuenta el número de usuarios activos (`admin`, `coordinador`, `vendedor`) para cada `tenantId`.
    - Con esos datos, el panel calcula la factura para cada cliente según las tarifas por licencia y la presenta para su aprobación y emisión.

---

## 4. Documentación Específica por Campaña

A nivel operativo de cada tenant, los flujos de trabajo pueden variar según la campaña. Para un análisis más profundo de cada tipo, consulta:

- **Campaña de Energía**: `ENERGIA_API_INTEGRATION.md`
- **Campaña de Telefonía**: `TELEFONIA_API_INTEGRATION.md`
- **Campaña de Cobranzas**: `VICIDIAL_API_INTEGRATION.md`
