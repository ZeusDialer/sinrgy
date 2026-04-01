# Guía Técnica y Funcional – Campaña de Telefonía Integrada Zeus + CRM

## 1. Visión General del Sistema

Esta guía detalla la arquitectura y el flujo operativo para una campaña de venta de servicios de telefonía, siguiendo un modelo "Zeus-first". En este modelo, Zeus (Vicidial) es el sistema primario para la gestión y marcación de leads, mientras que el CRM actúa como un sistema secundario para la gestión de postventa, una vez que una venta se ha confirmado.

### Objetivos Clave:
- **Maximizar Conversiones**: Optimizar la marcación y el reciclaje de leads directamente en Zeus.
- **Verificación de Servicio**: Permitir a los agentes verificar la viabilidad de la conexión antes de cerrar la venta.
- **Gestión de Ciclo de Vida**: Manejar altas nuevas, portabilidades y el "clawback" (bajas tempranas antes de la instalación completa).
- **Eficiencia Operativa**: Sincronizar solo ventas efectivas al CRM, manteniendo la base de datos limpia y enfocada.

---

## 2. Arquitectura y Flujo de Leads

El sistema se basa en una comunicación unidireccional para las ventas y una comunicación de control para el reciclaje y las actualizaciones de estado.

```mermaid
graph TD
    subgraph "Fuentes de Datos"
        F1[Proveedores de Leads (CSV/Excel)]
    end

    subgraph "Plataforma Call Center"
        Z[Zeus / Vicidial]
        M[Middleware API / Scripts]
        V[Servicio Verificación Conexión]
    end

    subgraph "Sistema de Gestión"
        CRM[CRM Interno]
    end

    F1 -->|Carga manual/automatizada| Z
    Z <-->|API| M
    Z -->|Enlace| V
    M -->|API REST (solo ventas)| CRM
```

### Flujo Detallado:
1.  **Carga de Leads en Zeus**:
    -   Los ficheros de leads (CSV/Excel) se cargan directamente en **Zeus**. Los campos mínimos son: `Nombre`, `Apellido`, `Telefono`, `Direccion`, `TipoAlta` (Nueva/Portabilidad), `LineasConvergentes`.
    -   Se crean listas por campaña y listas individuales automáticas por agente.

2.  **Marcación y Gestión en Zeus**:
    -   La campaña se ejecuta con marcación **predictiva** o **progresiva**.
    -   El agente contacta al cliente y utiliza un **enlace integrado** para verificar la conexión en tiempo real: `<a href="https://verificador.telefonia.com?telefono=..." target="_blank">Verificar Conexión</a>`.
    -   El agente registra la disposición final: `SALE` (Venta), `NO_CONVERTIDO`, `CLAWBACK`.

3.  **Sincronización de Ventas al CRM**:
    -   Solo cuando un agente marca la disposición `SALE`, el **Middleware** es notificado.
    -   El Middleware extrae los datos del lead y los envía al **CRM** vía API. La información incluye datos del cliente, tipo de alta, líneas convergentes y agente responsable.

4.  **Reciclaje y Clawback**:
    -   **No Convertido**: Un lead con disposición `NO_CONVERTIDO` vuelve a una lista de reciclaje para ser reintentado según las reglas de la campaña.
    -   **Clawback**: Si un cliente se da de baja antes de finalizar la instalación, un proceso (manual vía Excel o automático vía API del proveedor) actualiza el estado del lead a `CLAWBACK`.
    -   El lead en `CLAWBACK` se reasigna automáticamente:
        -   Al **agente original** si sigue activo.
        -   A una **lista de grupo de reciclaje** si el agente ya no está activo.

---

## 3. Código de Integración y Ejemplos

### 3.1. Envío de Leads al CRM (Python)

Este script se ejecuta en el middleware cuando Zeus notifica una venta (`SALE`).

```python
import requests
import json

def enviar_lead_crm(lead):
    """
    Envía lead al CRM solo si tiene estado SALE.
    """
    if lead.get('estado') != 'SALE':
        print(f"Lead {lead.get('id')} no enviado, estado: {lead.get('estado')}")
        return

    url = "https://crm.telefonia.com/api/leads"
    headers = {"Content-Type": "application/json", "Authorization": "Bearer TU_TOKEN_API_CRM"}
    data = {
        "nombre": lead.get("nombre"),
        "apellido": lead.get("apellido"),
        "telefono": lead.get("telefono"),
        "tipo_alta": lead.get("tipo_alta"),
        "lineas_convergentes": lead.get("lineas_convergentes"),
        "fecha_venta": lead.get("fecha_venta"),
        "agente": lead.get("agente")
    }
    try:
        response = requests.post(url, headers=headers, json=data, timeout=10)
        response.raise_for_status()
        print(f"Lead {lead.get('id')} enviado al CRM con éxito. Status: {response.status_code}")
    except requests.RequestException as e:
        print(f"Error al enviar lead {lead.get('id')} al CRM: {e}")

```

### 3.2. Servidor de Verificación de Conexión (Flask)

Un microservicio simple para simular la verificación de conexión.

```python
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route("/verificar_conexion", methods=["GET"])
def verificar_conexion():
    telefono = request.args.get('telefono')
    if not telefono:
        return jsonify({"error": "Número de teléfono requerido"}), 400
    
    # Lógica de verificación real aquí (vs. BBDD o API externa)
    conexion_disponible = True  # Simulado
    
    return jsonify({
        "telefono": telefono, 
        "conexion_disponible": conexion_disponible,
        "mensaje": "El cliente tiene cobertura de fibra óptica." if conexion_disponible else "No se encontró cobertura."
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
```

### 3.3. Lógica de Reciclaje (Python)

Función que determina a quién reasignar un lead.

```python
def reasignar_lead(lead, agentes_activos, grupo_respaldo="GRUPO_RECICLAJE"):
    """
    Reasigna leads que no se convirtieron o cayeron en clawback.
    """
    if lead.get('estado') in ['NO_CONVERTIDO', 'CLAWBACK']:
        agente_original = lead.get('agente_original')
        if agente_original in agentes_activos:
            lead['asignado_a'] = agente_original
            print(f"Lead {lead.get('id')} reasignado a agente original {agente_original}.")
        else:
            lead['asignado_a'] = grupo_respaldo
            print(f"Lead {lead.get('id')} reasignado a grupo de respaldo {grupo_respaldo}.")
        lead['estado'] = 'RECICLAJE'
    return lead
```

---

## 4. Dashboards y Vistas Clave

### 4.1. Vista del Agente
-   **Lista de Leads**: Acceso a su lista personal de leads asignados.
-   **Verificación de Conexión**: Un botón que abre el enlace `verificador.telefonia.com` con el teléfono del cliente.
-   **Formulario de Venta**: Campos para registrar tipo de alta, líneas convergentes y notas.
-   **Disposiciones rápidas**: Botones para `SALE`, `NO_CONVERTIDO`, `CLAWBACK`.

### 4.2. Vista del Administrador
-   **Gestión de Campañas**: Configuración de reglas de reciclaje, tiempos de espera y prioridades.
-   **Métricas de Rendimiento**: Dashboards con KPIs clave (tasa de conversión, ventas por agente, leads en clawback).
-   **Logs de Actividad**: Registro detallado de todas las acciones para auditoría y seguimiento.

---

## 5. Beneficios de esta Integración

-   **Automatización**: Reduce drásticamente el trabajo manual en la gestión de leads.
-   **Eficiencia**: Los agentes se centran en vender, no en gestionar listas.
-   **Calidad de Datos**: El CRM se mantiene limpio solo con información de ventas reales.
-   **Control Total**: Supervisión completa sobre el ciclo de vida del lead, incluyendo reciclajes y bajas.

---

## 6. Monitoreo y Observabilidad (Avanzado)

Para garantizar la robustez del sistema y diagnosticar problemas de forma proactiva, se recomienda implementar una estrategia de observabilidad.

1.  **Logs Centralizados**:
    -   **Herramientas**: Implementar una pila de logging centralizado como **Loki + Grafana** o **ELK (Elasticsearch, Logstash, Kibana)**.
    -   **Implementación**: Configurar el Middleware API para que envíe sus logs al colector de logs. Esto permite búsquedas y visualizaciones avanzadas de todas las interacciones.

2.  **Métricas Técnicas Clave**:
    -   Instrumentar el código del Middleware para exponer métricas clave (ej. usando un cliente de Prometheus).
    -   **Métricas a Seguir**:
        -   **Latencia de Sincronización de Venta**: Tiempo medio desde que se marca `SALE` en Zeus hasta que el lead se crea en el CRM.
        -   **Tasa de Errores de API (Middleware)**: Número de errores (HTTP 5xx, timeouts) al intentar sincronizar una venta con el CRM.
        -   **Disponibilidad del Servicio de Verificación**: Uptime y latencia del servicio de verificación de conexión. Una latencia alta puede impactar la productividad del agente.

3.  **Alertas Automáticas**:
    -   Configurar alertas en Grafana, Alertmanager o el sistema de monitoreo correspondiente.
    -   **Alertas Críticas**:
        -   **Middleware Inaccesible**: Si el Middleware API no responde o devuelve errores HTTP 5xx durante un período de tiempo determinado.
        -   **Discrepancias de Datos**: Si el número de ventas confirmadas en el CRM en un día no coincide con el número de disposiciones `SALE` registradas en Zeus (considerando un margen de tiempo para la sincronización).
        -   **Fallo del Verificador de Conexión**: Si el servicio de verificación de conexión está caído o su latencia supera un umbral crítico.

**Beneficio**: Esta estrategia de monitoreo avanzado permite detectar problemas de integración antes de que impacten el negocio (ej. ventas no sincronizadas, herramientas de agente no funcionales) y reduce drásticamente el tiempo de diagnóstico.