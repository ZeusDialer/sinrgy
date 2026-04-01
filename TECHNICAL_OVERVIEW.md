# Visión General de la Arquitectura Técnica y Funcional

## 1. Introducción y Filosofía: Plataforma SaaS Multi-Tenant

Este documento proporciona una visión consolidada de la arquitectura de la plataforma Synergy Sales Hub. El sistema está diseñado desde su núcleo como una solución **SaaS (Software as a Service) Multi-Tenant**, lo que permite que múltiples empresas cliente operen en un entorno seguro y aislado, mientras la administración central mantiene el control global.

La filosofía principal es la siguiente:
- **Aislamiento por Tenant**: Cada empresa cliente (tenant) tiene su propio espacio de trabajo, con sus usuarios, campañas y datos completamente aislados de los demás clientes.
- **Gestión Centralizada (Super Admin)**: Existe un rol de "Super Admin" (el dueño de la plataforma) que tiene una visión global de todos los tenants, permitiendo la gestión de clientes, la supervisión del estado de la plataforma y, crucialmente, la **facturación automatizada** basada en el uso (número de usuarios, consumo de IA, etc.), sin acceder a los datos de negocio privados de los clientes.
- **Integración con Zeus (Vicidial)**: A nivel operativo para cada tenant, la plataforma sigue un modelo **"Zeus-first"**, donde Zeus es el motor de marcación y la interfaz de Synergy se integra dentro del script de agente para proporcionar una experiencia de venta moderna y potente.

Para un desglose detallado de cómo se implementa el modelo multi-tenant, la facturación y el aislamiento de datos, consulta el siguiente documento:
- **`MULTI_TENANT_ARCHITECTURE.md`**

---

## 2. Arquitectura General de Componentes

```mermaid
graph TD
    subgraph "Super Admin (Plataforma Synergy)"
        SA_Panel[Panel de Super Admin]
        BillingAPI[API de Facturación y Métricas]
        CentralDB[(Base de Datos Centralizada)]
    end

    subgraph "Tenant A (Cliente Empresa A)"
        A_CRM[CRM Cliente A]
        A_Zeus[Zeus Cliente A]
    end
    
    subgraph "Tenant B (Cliente Empresa B)"
        B_CRM[CRM Cliente B]
        B_Zeus[Zeus Cliente B]
    end

    SA_Panel -- "Solicita Informe de Uso" --> BillingAPI
    BillingAPI -- "Consulta de Métricas de Uso" --> CentralDB

    A_CRM -- "Crea/Gestiona Usuarios" --> CentralDB
    B_CRM -- "Crea/Gestiona Usuarios" --> CentralDB
    
    A_Zeus -- "Flujo de Llamadas" --> A_CRM
    B_Zeus -- "Flujo de Llamadas" --> B_CRM
    
    style CentralDB fill:#f9f,stroke:#333,stroke-width:2px
    style BillingAPI fill:#ccf,stroke:#333,stroke-width:2px
```

- **Plataforma Synergy (Super Admin)**: Es el núcleo del negocio SaaS.
    - **Panel de Super Admin**: Tu interfaz para gestionar clientes, ver métricas de uso de la plataforma y ejecutar la facturación.
    - **API de Facturación y Métricas**: Un servicio interno que cuenta el número de usuarios activos para cada cliente.
    - **Base de Datos Centralizada**: Almacena los datos de todos los tenants y sus usuarios, garantizando el aislamiento con un `tenant_id`.

- **Tenant (Empresa Cliente)**: Cada uno de tus clientes.
    - **CRM Cliente**: La instancia de Synergy Sales Hub que tu cliente utiliza. Sus datos operativos (ventas, clientes finales, etc.) están aislados.
    - **Zeus Cliente**: La instancia de Vicidial de tu cliente, integrada con su CRM.

---

## 3. Ciclo de Vida y Flujo de Datos

1.  **Alta de Cliente (Tenant)**:
    - El **Super Admin** registra una nueva empresa cliente en su panel, creando un nuevo registro en la tabla `Tenants`.
    - Se le asigna un `tenantId` único y se crea su primer usuario `Master`.

2.  **Uso por parte del Cliente**:
    - El **Master** del cliente accede a su CRM y crea a sus propios usuarios (coordinadores, vendedores).
    - Cada usuario nuevo se guarda en la tabla `Users` de la Base de Datos Central con el `tenantId` de esa empresa.

3.  **Operación Diaria (Flujo Zeus-first)**:
    - Los **vendedores** del cliente trabajan desde su instancia de Zeus, que carga la interfaz de Synergy en el script de agente para gestionar las ventas.

4.  **Proceso de Facturación (Automatizado)**:
    - Al final del período (ej. fin de mes), el **Super Admin**, desde su panel, ejecuta el proceso de facturación.
    - El panel llama a la **API de Facturación**, que cuenta el número de usuarios activos (`Master`, `Coordinador`, `Vendedor`, etc.) para cada `tenantId`.
    - Con esos datos, el panel calcula la factura para cada cliente según las tarifas por licencia y la presenta para su aprobación y emisión.

---

## 4. Documentación Específica por Campaña

A nivel operativo de cada tenant, los flujos de trabajo pueden variar según la campaña. Para un análisis más profundo de cada tipo, consulta:

- **Campaña de Energía**: `ENERGIA_API_INTEGRATION.md`
- **Campaña de Telefonía**: `TELEFONIA_API_INTEGRATION.md`
- **Campaña de Cobranzas**: `VICIDIAL_API_INTEGRATION.md`