
import os
import requests
from flask import Flask, request, jsonify
from dotenv import load_dotenv

# ==========================
# Configuración
# ==========================

load_dotenv()

app = Flask(__name__)

# --- Credenciales y URLs (deberían estar en variables de entorno) ---
ZEUS_API_URL = os.getenv("ZEUS_API_URL", "https://zeus.example.com/vicidial/non_agent_api.php")
ZEUS_API_USER = os.getenv("ZEUS_API_USER", "api_user")
ZEUS_API_PASS = os.getenv("ZEUS_API_PASS", "api_pass")
ZEUS_API_SOURCE = os.getenv("ZEUS_API_SOURCE", "synergy-middleware")


CRM_API_URL = os.getenv("CRM_API_URL", "http://localhost:9002/api") # URL del CRM/Next.js
CRM_API_TOKEN = os.getenv("CRM_API_TOKEN", "crm_secret_token")

# --- Conexión a la base de datos (simulada, usarías un conector como mysql-connector-python) ---
# import mysql.connector
# db = mysql.connector.connect(...)


# ==========================
# Funciones de Utilidad (Helpers)
# ==========================

def call_vicidial_api(params):
    """
    Función genérica para hacer llamadas a la non_agent_api.php de Vicidial.
    """
    base_params = {
        "source": ZEUS_API_SOURCE,
        "user": ZEUS_API_USER,
        "pass": ZEUS_API_PASS,
        "format": "json" 
    }
    all_params = {**base_params, **params}
    
    try:
        response = requests.get(ZEUS_API_URL, params=all_params, timeout=10)
        response.raise_for_status() 
        try:
            return response.json()
        except ValueError:
            return {"error": "Respuesta no es JSON", "data": response.text}

    except requests.RequestException as e:
        print(f"Error de red al llamar a la API de Vicidial: {e}")
        return {"error": "Error de conexión con Vicidial", "details": str(e)}


# ==========================
# Endpoints del Middleware Vicidial
# ==========================

@app.route("/lead", methods=["GET"])
def get_lead_data():
    lead_id = request.args.get('lead_id')
    if not lead_id:
        return jsonify({"error": "lead_id es requerido"}), 400

    print(f"Buscando datos en Zeus para lead_id: {lead_id}")
    
    api_params = { "function": "get_lead_info", "lead_id": lead_id }
    result = call_vicidial_api(api_params)

    if "error" in result:
        return jsonify({"error": f"Lead no encontrado en Zeus con id {lead_id}", "details": result}), 404
    return jsonify(result)


@app.route("/disposition", methods=["POST"])
def handle_disposition():
    data = request.form.to_dict()
    lead_id = data.get('lead_id')
    disposition = data.get('disposition')
    agent = data.get('user')
    
    if not lead_id or not disposition:
        return jsonify({"error": "lead_id y disposition son requeridos"}), 400

    print(f"Recibida disposición '{disposition}' para lead {lead_id} por agente {agent}")
    
    return jsonify({"status": "success", "message": "Disposición procesada"}), 200


@app.route("/update_lead_status", methods=["POST"])
def update_lead_status_in_zeus():
    data = request.get_json()
    lead_id = data.get('zeus_lead_id')
    new_status = data.get('status')
    
    if not lead_id or not new_status:
        return jsonify({"error": "zeus_lead_id y status son requeridos"}), 400
    
    api_params = { "function": "update_lead", "vendor_lead_code": lead_id, "status": new_status }
    result = call_vicidial_api(api_params)

    if "error" in result:
        return jsonify(result), 500
    
    return jsonify({"status": "success", "details": result}), 200

# ==========================
# Arranque del Servidor
# ==========================

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
