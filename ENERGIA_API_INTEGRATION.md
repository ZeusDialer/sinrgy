# Guía Técnica y Operativa – Campaña de Energía (Flujo "Zeus-first")

## 1. Introducción y Objetivos

Este documento detalla la arquitectura operativa y técnica para una campaña de venta de energía, siguiendo un modelo "Zeus-first". En este flujo, Zeus (Vicidial) es el sistema primario para la gestión y marcación de leads, mientras que el CRM actúa como un sistema secundario para la gestión de postventa y el control de calidad (clawbacks).

### Objetivos Clave:
- **Maximizar Conversiones**: Optimizar la marcación y el reciclaje de leads directamente en Zeus.
- **Controlar el Clawback**: Automatizar la detección y reasignación de ventas anuladas para su recuperación.
- **Eficiencia Operativa**: Reducir la carga de datos en el CRM solo a ventas efectivas y automatizar procesos manuales.

---

## 2. Flujo Operativo "Zeus-first"

1.  **Carga de Leads**:
    -   Los ficheros de leads (CSV/Excel) se cargan directamente en **Zeus**.
    -   Se crean listas por campaña (ej. `ENERGIA_Q3`) y, si aplica, listas individuales por agente (ej. `AGT_1023_JUAN`).

2.  **Marcación en Zeus**:
    -   La campaña se ejecuta con marcación **predictiva** o **progresiva** según la estrategia.
    -   Los agentes utilizan un script dinámico en Zeus para gestionar las llamadas.
    -   **Disposiciones clave**: `SALE` (Venta), `CLAW` (Clawback), `CALLBK` (Volver a llamar), `NI` (No Interesado), `NA` (No Contesta).

3.  **Sincronización de Ventas al CRM**:
    -   Cuando un agente marca una llamada con la disposición `SALE`, el **Middleware** es notificado.
    -   El Middleware extrae los datos del lead y la llamada y los envía al **CRM** vía API (`POST /leads/import`).
    -   El CRM crea un nuevo registro de cliente/contrato solo con la información de la venta confirmada.

4.  **Gestión de Clawbacks (Bajas Tempranas)**:
    -   Periódicamente (diaria/semanalmente), se descarga un fichero **Excel** del CRM del proveedor de energía con el estado de los contratos.
    -   Un **worker/script automatizado** procesa este Excel:
        -   Identifica los contratos que han sido dados de baja (clawback).
        -   Para cada clawback, realiza una llamada a la API del Middleware para:
            1.  Actualizar el estado del lead en Zeus a `CLAW`.
            2.  **Crear un registro de histórico de clawback en el CRM** con la fecha y el motivo de la baja.
    -   El Middleware actualiza la disposición del lead en Zeus a `CLAW` y guarda el histórico de la baja en el CRM.

5.  **Reciclaje y Reasignación en Zeus**:
    -   **Clawbacks**: Un lead marcado como `CLAW` se reasigna automáticamente:
        -   Al **agente original** si sigue activo en la compañía.
        -   A una **lista de grupo de reciclaje** si el agente original ya no está activo.
    -   **Leads No Convertidos**: Leads con disposiciones como `NA` (No Contesta) o `CALLBK` vuelven al "hopper" de marcación según las reglas de reciclaje de la campaña en Zeus.

---

## 3. Arquitectura Técnica

```mermaid
graph TD
    subgraph "Fuentes de Datos"
        F1[Proveedores de Leads (CSV/Excel)]
        F2[CRM Proveedor Energía (Excel Clawbacks)]
    end

    subgraph "Plataforma Call Center"
        Z[Zeus / Vicidial]
        M[Middleware API]
        W[Worker Script (Python)]
    end

    subgraph "Sistema de Gestión"
        CRM[CRM Interno]
    end

    F1 -->|Carga manual/automatizada| Z
    F2 -->|Descarga manual/FTP| W

    Z <-->|API (Non-Agent/Agent)| M
    M <-->|API REST| CRM

    W -->|Llamadas API| M

    style Z fill:#cde4ff
    style M fill:#d2ffd2
    style W fill:#d2ffd2
    style CRM fill:#ffe4c4
```

-   **Carga Inicial**: Los leads entran directamente a Zeus.
-   **Integración en Venta**: El flujo `Zeus -> Middleware -> CRM` se activa solo en la disposición `SALE`.
-   **Proceso de Clawback**: El flujo `Excel -> Worker -> Middleware -> Zeus y CRM` actualiza el estado en Zeus y guarda el histórico en el CRM.

---

## 4. Configuración y APIs

### 4.1. Configuración en Zeus

-   **Listas por Agente**: Es crucial crear listas individuales para la reasignación de clawbacks. Ej: `1001_JUAN_PEREZ_RECYCLE`.
-   **Listas de Grupo**: Una lista general para clawbacks de agentes inactivos. Ej: `9999_RECICLAJE_ENERGIA`.
-   **Campos Personalizados**: Utilizar campos custom en Zeus para almacenar IDs externos (del CRM, del proveedor) y datos relevantes para el reciclaje.
-   **Dispo URL**: Configurar en la campaña de Zeus la URL del endpoint del Middleware (`/calls/disposition`) para que notifique cada vez que un agente guarda una disposición.

### 4.2. Endpoints del Middleware (Ejemplos)

-   `POST /leads/import` (Hacia el CRM):
    -   **Payload**: `{ "lead_id": "...", "customer_name": "...", "product_sold": "...", "agent_id": "...", "sale_date": "..." }`
    -   **Acción**: Crea un nuevo cliente/contrato en el CRM con los datos de la venta.

-   `POST /leads/{lead_id}/clawback` (Desde el Worker):
    -   **Payload**: `{ "status": "CLAWBACK", "reason": "Cliente desiste por precio", "churn_date": "2024-08-15" }`
    -   **Acción**: 
        1. Actualiza la disposición del lead en Zeus a `CLAW` y activa la lógica de reasignación.
        2. Crea un registro en la tabla `Clawback` del CRM asociado a la venta original.

---

## 5. Playbook de Despliegue del Worker de Clawbacks

Este es un plan para desplegar el script de Python que procesa los Excels de clawback en un servidor Linux.

1.  **Instalar Dependencias**:
    ```bash
    sudo apt update
    sudo apt install python3 python3-pip -y
    pip3 install requests pandas openpyxl
    ```

2.  **Colocar Script**:
    -   **Carpeta**: `/opt/zeus_worker/`
    -   **Script**: `energia-worker-script.py` (Ver fichero en la raíz del proyecto).

3.  **Configurar Variables de Entorno**:
    -   Crear un fichero `.env` en `/opt/zeus_worker/` con las credenciales:
        ```
        ZEUS_API_BASE="https://api.zeus.example.com"
        MIDDLEWARE_API_URL="https://middleware.example.com/api"
        API_TOKEN="tu_token_secreto"
        EXCEL_PATH="/var/data/clawbacks/reporte_diario.xlsx"
        LOG_PATH="/opt/zeus_worker/logs"
        RECYCLE_GROUP_LIST_ID="9999"
        ```

4.  **Configurar Tarea Programada (Cron)**:
    -   Editar el crontab del sistema: `crontab -e`
    -   Añadir una línea para ejecutar el script diariamente a las 8:00 AM:
        ```cron
        0 8 * * * /usr/bin/python3 /opt/zeus_worker/energia-worker-script.py >> /opt/zeus_worker/logs/cron_output.log 2>&1
        ```

5.  **Monitoreo**:
    -   **Revisión de Logs**: Revisar diariamente los logs generados por el script en `/opt/zeus_worker/logs/` para asegurar que las operaciones se completan con éxito. Buscar mensajes de `ERROR` o `FATAL`.
    -   **Alertas Básicas**: Configurar una alerta de monitoreo (ej. con Nagios, Zabbix o un servicio en la nube) que notifique si la tarea cron no se ejecuta o si el fichero de log no se ha modificado en 24 horas.

---

## 6. Monitoreo y Observabilidad (Avanzado)

Para garantizar la robustez del sistema y diagnosticar problemas de forma proactiva, se recomienda implementar una estrategia de observabilidad.

1.  **Logs Centralizados**:
    -   **Herramientas**: Implementar una pila de logging centralizado como **Loki + Grafana** o **ELK (Elasticsearch, Logstash, Kibana)**.
    -   **Implementación**: Configurar el worker de Python para que envíe sus logs (usando librerías como `python-logging-loki`) al colector de logs en lugar de a un fichero de texto plano. Esto permite búsquedas y visualizaciones avanzadas.

2.  **Métricas Técnicas Clave**:
    -   Instrumentar el código (Middleware y Workers) para exponer métricas clave (ej. usando un cliente de Prometheus).
    -   **Métricas a Seguir**:
        -   **Latencia de Sincronización**: Tiempo medio desde que una disposición `SALE` se guarda en Zeus hasta que el lead se crea en el CRM.
        -   **Tasa de Errores del Worker**: Número de errores (API, formato de datos, etc.) por cada ejecución del worker.
        -   **Latencia de Procesamiento de Clawbacks**: Tiempo total que tarda el worker en procesar el fichero Excel.
        -   **Tasa de Clawback (%)**: Porcentaje de bajas por agente y por campaña.
        -   **Leads Procesados vs. Errores**: Ratio de leads procesados con éxito frente a los que fallaron en cada ejecución.

3.  **Alertas Automáticas**:
    -   Configurar alertas en Grafana, Alertmanager o el sistema de monitoreo correspondiente.
    -   **Alertas Críticas**:
        -   **Worker No Ejecutado**: Si la tarea programada no se ejecuta en su ventana de tiempo esperada.
        -   **Discrepancias de Datos**: Si el número de ventas confirmadas en el CRM en un día no coincide con el número de disposiciones `SALE` registradas en Zeus (considerando un margen de tiempo para la sincronización).
        -   **Pico de Errores**: Si la tasa de errores de un worker o del middleware supera un umbral predefinido.

**Beneficio**: Esta estrategia de monitoreo avanzado permite detectar problemas de integración antes de que impacten el negocio (ej. ventas no sincronizadas, clawbacks no procesados) y reduce drásticamente el tiempo de diagnóstico.