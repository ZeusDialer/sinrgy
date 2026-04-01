
import pandas as pd
import requests
import datetime
import os
from dotenv import load_dotenv

# ==========================
# Configuración
# ==========================

# Cargar variables de entorno desde un fichero .env
load_dotenv()

MIDDLEWARE_API_URL = os.getenv("MIDDLEWARE_API_URL", "https://middleware.example.com/api")
API_TOKEN = os.getenv("API_TOKEN", "TU_TOKEN_SECRETO")
EXCEL_PATH = os.getenv("EXCEL_PATH", "/var/data/clawbacks/reporte_diario.xlsx")
LOG_PATH = os.getenv("LOG_PATH", "/opt/zeus_worker/logs")

# Crear carpeta de logs si no existe
os.makedirs(LOG_PATH, exist_ok=True)
log_file = os.path.join(LOG_PATH, f"log_{datetime.date.today()}.txt")

def log(msg):
    """Función simple para logging en fichero y consola."""
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    log_entry = f"{timestamp} - {msg}"
    with open(log_file, "a") as f:
        f.write(log_entry + "\n")
    print(log_entry)

# ==========================
# Funciones de API
# ==========================

def update_lead_status_via_middleware(zeus_lead_id, status, original_agent_id, motivo):
    """
    Llama al endpoint del middleware para actualizar el estado de un lead en Zeus.
    El middleware se encarga de la lógica de reasignación.
    """
    url = f"{MIDDLEWARE_API_URL}/leads/{zeus_lead_id}/status"
    headers = {
        "Authorization": f"Bearer {API_TOKEN}",
        "Content-Type": "application/json"
    }
    payload = {
        "status": status,
        "original_agent_id": original_agent_id,
        "motivo": motivo, # 'CLAWBACK' o 'RENEWAL'
    }
    
    try:
        response = requests.patch(url, json=payload, headers=headers, timeout=10)
        
        if response.status_code == 200:
            log(f"OK: Lead {zeus_lead_id} actualizado a {status} por motivo {motivo} a través del middleware.")
            return True
        else:
            log(f"ERROR: Fallo al actualizar lead {zeus_lead_id}. Status: {response.status_code}, Body: {response.text}")
            return False
            
    except requests.RequestException as e:
        log(f"EXCEPTION: Error de red al contactar el middleware: {e}")
        return False

# ==========================
# Lógica Principal del Worker
# ==========================

def main():
    log("Iniciando worker de procesamiento de clawbacks y renovaciones...")

    # --- 1. Leer el fichero Excel ---
    try:
        df = pd.read_excel(EXCEL_PATH)
        # Asegurarse de que las columnas esperadas existen
        required_columns = ['zeus_lead_id', 'estado_contrato', 'agent_id_original', 'fecha_fin_contrato']
        if not all(col in df.columns for col in required_columns):
            log(f"FATAL: El fichero Excel no contiene las columnas requeridas: {required_columns}")
            return
        
        # Convertir fechas para poder comparar
        df['fecha_fin_contrato'] = pd.to_datetime(df['fecha_fin_contrato'])

    except FileNotFoundError:
        log(f"ERROR: No se encontró el fichero Excel en la ruta: {EXCEL_PATH}")
        return
    except Exception as e:
        log(f"FATAL: Error al leer el fichero Excel: {e}")
        return

    log(f"Se han leído {len(df)} registros del fichero Excel.")
    
    processed_count = 0
    today = datetime.datetime.now()
    
    # --- 2. Procesar cada fila del DataFrame ---
    for index, row in df.iterrows():
        zeus_lead_id = row['zeus_lead_id']
        contract_status = row['estado_contrato']
        original_agent_id = row['agent_id_original']
        end_date = row['fecha_fin_contrato']

        # --- Lógica de Clawback ---
        if contract_status.upper() in ['BAJA', 'ANULADO', 'CLAWBACK']:
            log(f"Procesando CLAWBACK para lead ID: {zeus_lead_id}")
            success = update_lead_status_via_middleware(
                zeus_lead_id=zeus_lead_id,
                status="CLAW",
                original_agent_id=original_agent_id,
                motivo="CLAWBACK"
            )
            if success:
                processed_count += 1
        
        # --- Lógica de Renovación ---
        # Si el contrato está activo y finaliza en los próximos 30 días, lo marcamos para renovación.
        elif contract_status.upper() == 'ACTIVO' and (end_date - today).days <= 30:
             log(f"Procesando RENEWAL para lead ID: {zeus_lead_id}")
             success = update_lead_status_via_middleware(
                zeus_lead_id=zeus_lead_id,
                status="RENEW", # Una nueva disposición para campañas de renovación
                original_agent_id=original_agent_id,
                motivo="RENEWAL"
            )
             if success:
                processed_count += 1


    log(f"Proceso finalizado. Se han procesado {processed_count} leads (clawbacks y renovaciones).")

if __name__ == "__main__":
    main()
