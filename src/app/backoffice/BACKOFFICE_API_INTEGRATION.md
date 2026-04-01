# Guía de Integración y Flujo de Datos: Backoffice ↔ Vicidial API

## 1. Visión General y Objetivos

Este documento detalla la arquitectura de integración entre el **Pipeline de Backoffice** y la **API de Vicidial**. El objetivo es crear un sistema cohesivo donde las acciones en la interfaz de Backoffice se reflejen en tiempo real en Vicidial, y viceversa, proporcionando una herramienta de gestión potente y sincronizada para los managers y coordinadores.

### Objetivos Clave:
- **Sincronización en Tiempo Real:** Las actualizaciones de estado, notas o asignaciones deben ser bidireccionales.
- **Eficiencia Operativa:** Centralizar la gestión de casos post-venta en una única interfaz visual.
- **Rendimiento y Escalabilidad:** La API debe ser capaz de manejar filtros complejos y devolver datos de forma eficiente para no sobrecargar ni la interfaz ni el servidor de Vicidial.
- **Inteligencia de Negocio:** Proveer KPIs y alertas automáticas basadas en los datos consolidados de ambas plataformas.

---

## 2. Diagrama de Arquitectura

```mermaid
graph TD
    subgraph "Interfaz de Usuario"
        UI_Filters[Filtros Avanzados]
        UI_KPIs[Tarjetas de KPIs]
        UI_Pipeline[Pipeline Kanban]
        UI_Modal[Modal de Detalle]
    end

    subgraph "Backend (API Next.js)"
        API_Proxy[API Proxy / Route Handlers]
        DB[(Base de Datos Interna)]
    end

    subgraph "Sistemas Externos"
        Vicidial[API Non-Agent de Vicidial]
    end

    UI_Filters -->|Petición con filtros| API_Proxy
    UI_KPIs -->|Petición de KPIs| API_Proxy
    UI_Pipeline -->|Petición de casos| API_Proxy
    UI_Pipeline -- "Drag & Drop" --> API_Proxy
    UI_Modal -- "Guardar Cambios" --> API_Proxy

    API_Proxy <-->|Consultas y Sincronización| DB
    API_Proxy <-->|Llamadas a API| Vicidial

    style UI_Pipeline fill:#cde4ff,stroke:#333
    style API_Proxy fill:#d2ffd2,stroke:#333
    style Vicidial fill:#ffe4c4,stroke:#333
```

---

## 3. Flujo de Trabajo Detallado

1.  **Inicio y Carga Inicial:**
    -   Un usuario (Master, Coordinador) accede a la página del Backoffice.
    -   El hook `useBackofficeVicidial` dispara una llamada inicial a la API del backend (`GET /api/cases` y `GET /api/kpis`) con filtros por defecto (rol del usuario, rango de fechas actual).
    -   El backend consulta su base de datos interna y/o llama a la API de Vicidial para obtener los casos y calcular los KPIs.
    -   La interfaz se renderiza con el pipeline y los KPIs poblados.

2.  **Uso de Filtros:**
    -   El usuario modifica un filtro (ej. selecciona un comercial específico).
    -   El `useEffect` en el componente detecta el cambio en el estado del filtro.
    -   Se realiza una nueva llamada a `GET /api/cases` con los nuevos parámetros de consulta.
    -   El backend devuelve la lista de casos filtrada, y la interfaz se actualiza automáticamente.

3.  **Acción de Arrastrar y Soltar (Drag & Drop):**
    -   El usuario arrastra un `CasoCard` de la columna "En Progreso" a "Resuelto".
    -   La función `handleDragEnd` se ejecuta, identificando el ID del caso y el nuevo estado.
    -   Se llama a la función `updateCase` del hook.
    -   El hook realiza una petición `PATCH /api/cases/:id` con el `status` actualizado.
    -   El backend actualiza el caso en la base de datos interna y, crucialmente, realiza una llamada a la API de Vicidial para actualizar el estado del lead correspondiente.
    -   La UI se actualiza optimistamente mientras la petición se completa en segundo plano.

4.  **Edición en Modal:**
    -   El usuario hace clic en una tarjeta de caso, abriendo el `CasoModal`.
    -   El usuario modifica el título, la prioridad o añade una nueva nota.
    -   Al hacer clic en "Guardar", se llama a `updateCase` con todos los datos modificados.
    -   La petición `PATCH /api/cases/:id` se envía al backend con el payload completo.
    -   El backend actualiza todos los campos en la base de datos y sincroniza los cambios relevantes (notas, estado) con Vicidial.

---

## 4. Definición de Endpoints de la API Backend

| Endpoint             | Método | Descripción                                                                                   |
| -------------------- | ------ | --------------------------------------------------------------------------------------------- |
| `/api/kpis`            | `GET`  | Devuelve los KPIs clave (pedidos, incidencias, etc.) según los filtros de query params.       |
| `/api/cases`           | `GET`  | Obtiene una lista de casos filtrada por `fecha`, `comercial`, `campaña` y/o `prioridad`.        |
| `/api/cases/:id`       | `PATCH`| Actualiza un caso específico. El body puede contener `status`, `priority`, `title`, `notes`, etc. |
| `/api/cases`           | `POST` | Crea un nuevo caso en el sistema y lo sincroniza con Vicidial.                                |
| `/api/commercials`     | `GET`  | Devuelve la lista de comerciales disponibles según el rol del usuario que realiza la petición.   |
| `/api/campaigns`       | `GET`  | Devuelve la lista de campañas activas.                                                        |
| `/api/export`          | `POST` | Recibe un objeto con los filtros activos y devuelve un fichero Excel o PDF para su descarga.  |
| `/api/alerts`          | `GET`  | Devuelve una lista de casos que requieren atención inmediata (ej. SLA a punto de expirar).    |

---

## 5. Diagrama de Secuencia: Actualización de un Caso

```mermaid
sequenceDiagram
    participant UI as Interfaz de Usuario
    participant API as API Backend (Next.js)
    participant DB as Base de Datos
    participant Vicidial as API de Vicidial

    UI->>API: PATCH /api/cases/{id} (status: 'Resuelto')
    API->>DB: UPDATE Cases SET status='Resuelto' WHERE id={id}
    DB-->>API: Confirmación de Update
    API->>Vicidial: POST /non_agent_api.php (function=update_lead, lead_id={leadId}, status='SALE')
    Vicidial-->>API: Confirmación de Vicidial
    API-->>UI: 200 OK (devuelve caso actualizado)
    UI->>UI: Actualiza el estado visual del pipeline
```
Este diagrama ilustra cómo una simple acción en la interfaz desencadena una cascada de actualizaciones que mantienen la consistencia de los datos en todo el ecosistema.
