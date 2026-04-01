# Guía de Integración: Zeus (Vicidial) + CRM para Cobranzas (Flujo Zeus-first)

Este documento detalla la integración de una campaña de cobranzas siguiendo el modelo **"Zeus-first"**. En este flujo, toda la información del lead reside en Zeus, y el CRM actúa como un sistema de registro para eventos clave como promesas de pago o pagos realizados.

## 1. Flujo de Trabajo "Zeus-first" para Cobranzas

1.  **Carga de Leads en Zeus**:
    -   Se carga un fichero CSV en Zeus con toda la información necesaria para la gestión. Los campos del lead de Vicidial se utilizan para almacenar datos como `debt_amount`, `debt_due_date`, etc.
    -   El CRM no interviene en esta fase.

2.  **Script de Agente en Zeus**:
    -   El script de agente de Vicidial se configura para mostrar directamente las variables del lead, como `{{first_name}}`, `{{debt_amount}}`, etc.
    -   No hay llamadas a APIs externas en tiempo real para obtener datos, lo que hace el sistema más rápido y robusto.

3.  **Disposición de la Llamada**:
    -   El agente gestiona la llamada y selecciona una disposición final en Zeus (ej: `PTP` - Promesa de Pago, `PAGO` - Pago Realizado, `NEG` - Negativa de Pago).
    -   La campaña de Zeus está configurada con una **`Dispo URL`**. Cuando se selecciona una disposición clave (`PTP`, `PAGO`), Zeus envía automáticamente todos los datos del lead a un endpoint del **Middleware**.

4.  **Actualización en CRM (Post-Llamada)**:
    -   El **Middleware** recibe la notificación de Zeus.
    -   Procesa los datos y crea o actualiza el registro correspondiente en el **CRM interno**, guardando el histórico de la gestión (ej. una nueva promesa de pago con su fecha y monto).

5.  **Reciclaje y Gestión de Listas**:
    -   Toda la lógica de reciclaje (reintentos, leads en "enfriamiento") se gestiona 100% dentro de las reglas de la campaña de Vicidial.

---

## 2. Configuración y Código de Ejemplo

### 2.1. Script de Agente (Campos de Vicidial)

El script es similar, pero ahora las variables son campos estándar o personalizados de Vicidial.

```html
<!-- Título: Gestión de Cobranza – Script Zeus -->
<h4>Apertura & Verificación</h4>
<p>
    Hola <b>--A--first_name--B--</b>, le hablo de <b>--A--custom_company_name--B--</b>.
    Le contacto respecto a su cuenta con número <b>--A--vendor_lead_code--B--</b>.
    Presenta un saldo pendiente de <b>--A--custom_debt_amount--B-- €</b>, con vencimiento el <b>--A--custom_due_date--B--</b>.
</p>

<h4>Oferta de Negociación</h4>
<p>Actualmente podemos ofrecerle: <b>--A--custom_offer_text--B--</b></p>

<!-- Los campos de notas se rellenan y guardan en el lead de Vicidial -->
<b>Notas del Agente:</b><br>
<textarea name="comments" rows="4" cols="50">--A--comments--B--</textarea>
```

### 2.2. Middleware: Endpoint de Disposición (Python/Flask)

Este es el único endpoint clave que necesita el middleware para este flujo. Recibe la notificación de Zeus y actualiza el CRM.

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
    # Vicidial envía los datos como un formulario web
    data = request.form.to_dict()
    
    lead_id = data.get('lead_id')
    disposition = data.get('disposition')
    
    print(f"Recibida disposición '{disposition}' para lead_id {lead_id}")

    # --- Lógica de Negocio ---
    # Solo actuar en disposiciones clave para no saturar el CRM
    if disposition in ['PTP', 'PAGO']:
        
        # 1. Preparar el payload para el CRM
        crm_payload = {
            "zeus_lead_id": lead_id,
            "estado_gestion": disposition, # PTP o PAGO
            "fecha_evento": data.get('call_date'),
            "importe_acordado": data.get('custom_debt_amount'), # O un campo específico para el acuerdo
            "fecha_promesa_pago": data.get('custom_ptp_date'), # Si el agente lo rellenó
            "notas_agente": data.get('comments'),
            "url_grabacion": data.get('recording_url')
        }
        
        # 2. Notificar al CRM interno
        headers = {"Authorization": f"Bearer {CRM_API_TOKEN}"}
        try:
            response = requests.post(CRM_API_URL, json=crm_payload, headers=headers)
            response.raise_for_status()
            print(f"Evento del lead {lead_id} notificado al CRM con éxito.")
        except requests.RequestException as e:
            print(f"ERROR: No se pudo notificar al CRM para el lead {lead_id}: {e}")
            # Aquí se podría añadir lógica de reintentos (ej. con Celery/Redis)
    
    # Devolver siempre una respuesta exitosa a Zeus para que no reintente la notificación.
    # Vicidial espera una salida específica, a menudo un string.
    return "OK", 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)

```

---

## 3. Diagrama de Flujo Simplificado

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