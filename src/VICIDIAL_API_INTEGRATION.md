# Guía de Integración: Zeus (Vicidial) + CRM para Cobranzas (Flujo Zeus-first)

Este documento detalla la integración de una campaña de cobranzas siguiendo el modelo **"Zeus-first"**. En este flujo, toda la información del lead reside en Zeus, y el CRM actúa como un sistema de registro para eventos clave como promesas de pago o pagos realizados.

## 1. Flujo de Trabajo "Zeus-first" para Cobranzas

1.  **Carga de Leads en Zeus**:
    -   Se carga un fichero CSV en Zeus con toda la información necesaria para la gestión. Los campos del lead de Vicidial se utilizan para almacenar datos como `debt_amount`, `debt_due_date`, etc.
    -   El CRM no interviene en esta fase.

2.  **Script de Agente en Zeus**:
    -   El script de agente de Vicidial se configura para mostrar directamente las variables del lead, como `{{first_name}}`, `{{debt_amount}}`, etc., **y/o para cargar la página de Ventas de Synergy (`/ventas?phone_number=--A--phone_number--B--`) en un iframe.**
    -   Al recibir una llamada o buscar un teléfono, la aplicación de Synergy se carga y realiza una consulta en tiempo real a la API de Zeus para obtener los datos actualizados del cliente y mostrarlos en una interfaz moderna y unificada.

3.  **Disposición de la Llamada**:
    -   El agente gestiona la llamada y selecciona una disposición final en Zeus (ej: `PTP` - Promesa de Pago, `PAGO` - Pago Realizado, `NEG` - Negativa de Pago).
    -   La campaña de Zeus está configurada con una **`Dispo URL`**. Cuando se selecciona una disposición clave (`PTP`, `PAGO`), Zeus envía automáticamente todos los datos del lead a un endpoint del **Middleware**.

4.  **Actualización en CRM (Post-Llamada)**:
    -   El **Middleware** recibe la notificación de Zeus.
    -   Procesa los datos y crea o actualiza el registro correspondiente en el **CRM interno**, guardando el histórico de la gestión (ej. una nueva promesa de pago con su fecha y monto).

5.  **Reciclaje y Gestión de Listas**:
    -   Toda la lógica de reciclaje (reintentos, leads en "enfriamiento") se gestiona 100% dentro de las reglas de la campaña de Vicidial.

---

## 2. Automatización de Listas de Reciclaje y Gestión de Bajas

### 2.1. Creación Automática de Listas de Reciclaje
-   **Proceso**: Cuando se da de alta un nuevo usuario con rol de "Comercial" en Synergy Sales Hub, el sistema realiza una llamada automática a la API de Vicidial para crear una lista de reciclaje personal.
-   **Formato de la Lista**:
    -   **ID de la Lista**: `{ID_Agente}_RECYCLE` (Ej: `1001_RECYCLE`).
    -   **Nombre de la Lista**: `Reciclaje - {Nombre del Agente}`.
-   **Beneficio**: Esto asegura que cada agente tenga su propia cola de leads para recuperar, manteniendo la titularidad de sus clawbacks.

### 2.2. Gestión de Agentes Inactivos
-   **Detección**: Cuando un agente es dado de baja en el sistema, se dispara un proceso de reasignación de leads.
-   **Lógica de Reasignación**:
    1.  El sistema busca todos los leads pendientes en la lista de reciclaje personal del agente inactivo (ej. `1001_RECYCLE`).
    2.  Identifica a todos los **miembros activos** del mismo equipo que el agente dado de baja.
    3.  Los leads se **distribuyen equitativamente** entre las listas de reciclaje de los miembros activos del equipo.
    4.  Si el agente inactivo era el único miembro de su equipo, todos sus leads se mueven a una **lista de reciclaje general** (`9999`) para que un coordinador los gestione.
-   **Beneficio**: Garantiza que ningún lead quede huérfano y que las oportunidades de recuperación se gestionen de forma continua.

## 3. Código de Ejemplo y Configuración

### 3.1. Middleware: Endpoint de Disposición (Python/Flask)

Este endpoint recibe la notificación de Zeus y actualiza el CRM. Es el corazón de la integración post-llamada.

```python
from flask import Flask, request, jsonify

app = Flask(__name__)

# URL del CRM interno
CRM_API_URL = "https://tu-crm.com/api/cobranzas"
CRM_API_TOKEN = "TU_TOKEN_SECRETO"

@app.route("/disposition/cobranzas", methods=["POST"])
def handle_cobranzas_disposition():
    """
    Endpoint para recibir notificaciones de disposición desde la campaña de Cobranzas de Zeus.
    """
    data = request.form.to_dict()
    lead_id = data.get('lead_id')
    disposition = data.get('disposition')
    
    print(f"Recibida disposición '{disposition}' para lead_id {lead_id}")

    if disposition in ['PTP', 'PAGO']:
        crm_payload = {
            "zeus_lead_id": lead_id,
            "estado_gestion": disposition,
            "fecha_evento": data.get('call_date'),
            "importe_acordado": data.get('custom_debt_amount'),
            "fecha_promesa_pago": data.get('custom_ptp_date'),
            "notas_agente": data.get('comments'),
            "url_grabacion": data.get('recording_url')
        }
        
        headers = {"Authorization": f"Bearer {CRM_API_TOKEN}"}
        try:
            response = requests.post(CRM_API_URL, json=crm_payload, headers=headers)
            response.raise_for_status()
            print(f"Evento del lead {lead_id} notificado al CRM con éxito.")
        except requests.RequestException as e:
            print(f"ERROR: No se pudo notificar al CRM para el lead {lead_id}: {e}")
            
    return "OK", 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)
```

## 4. Diagrama de Flujo Simplificado

```mermaid
sequenceDiagram
    participant Zeus as Zeus (Vicidial)
    participant Agente
    participant Middleware as Middleware API
    participant CRM as CRM de Cobranzas

    Zeus->>Agente: Entrega llamada (lead con todos los datos)
    Agente->>Agente: Gestiona la llamada usando el script
    Agente->>Zeus: Guarda disposición (ej. 'PTP') y notas
    
    alt Disposición es PTP o PAGO
        Zeus->>Middleware: POST /disposition/cobranzas (Notificación automática)
        Middleware->>CRM: POST /api/cobranzas (Crea registro de evento)
        CRM-->>Middleware: Confirmación 201 Created
        Middleware-->>Zeus: Respuesta OK
    end
```

### Ventajas de este Enfoque
*   **Rapidez**: El agente no espera a que un sistema externo cargue los datos. La información ya está en Zeus.
*   **Robustez**: Se elimina un punto de fallo crítico (la consulta al CRM en tiempo real). Si el CRM está caído, Zeus sigue funcionando al 100%.
*   **Simplicidad**: El middleware es más sencillo, ya que solo reacciona a eventos, no tiene que servir datos en tiempo real.
*   **CRM Limpio**: El CRM solo almacena acciones de valor (promesas de pago, pagos realizados), no el historial completo de llamadas de cada lead.
*   **Automatización Completa**: La gestión de listas y la reasignación de leads por baja de un agente están totalmente automatizadas, reduciendo la carga administrativa.
