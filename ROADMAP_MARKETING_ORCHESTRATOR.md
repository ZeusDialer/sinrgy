# Roadmap de Implementación: ZeusAI Marketing Orchestrator

## Visión General

Este documento traza el plan de desarrollo por fases para construir el "ZeusAI Marketing Orchestrator". Cada fase es un bloque funcional que se construye sobre el anterior, garantizando estabilidad, entrega de valor incremental y mitigando riesgos.

---

### **Fase 0: Cimientos y Estabilización (Base Técnica Robusta)**

*   **Objetivo:** Asegurar que la plataforma base (monorepo, scripts, entornos, CI/CD) sea 100% estable y escalable antes de añadir nuevas funcionalidades.
*   **Acciones Clave:**
    1.  **Refactorizar `package.json` y Scripts:** Implementar un `package.json` raíz robusto con scripts claros y consistentes para `dev`, `build` y `start` de cada workspace.
    2.  **Validar Workspaces de NPM:** Asegurar que la configuración (`.npmrc`) resuelve los errores `ENOWORKSPACES` de forma definitiva.
    3.  **Contenerización con Docker:** Crear ficheros `Dockerfile` y `docker-compose.yml` para que cualquier desarrollador pueda levantar el entorno completo (frontend, backend, middleware, bases de datos) con un solo comando, eliminando problemas de configuración local.
    4.  **Implementar un pipeline de CI/CD básico:** Configurar GitHub Actions (o similar) para que ejecute tests automáticamente en cada commit, asegurando que los cambios no rompan la aplicación.
*   **Resultado Esperado:** Un entorno de desarrollo "a prueba de balas", rápido de configurar y con verificaciones automáticas que garantizan la estabilidad del código base.

---

### **Fase 1: El Bucle de Conversión (Prueba de Concepto - POC)**

*   **Objetivo:** Cerrar el ciclo de atribución por primera vez. Conectar el resultado de una llamada en Zeus/Vicidial con la campaña de marketing que la originó, permitiendo que las plataformas de anuncios optimicen para ventas reales.
*   **Acciones Clave:**
    1.  **Integración de API de Conversiones:** Desarrollar conectores para enviar eventos de conversión offline a Google Ads (Enhanced Conversions for Leads) y Meta (Conversions API).
    2.  **Centralización de Eventos:** Implementar un gestor de etiquetas server-side (como Google Tag Manager Server-Side) para centralizar la ingesta de eventos (clics, leads) y facilitar el debugging y la gobernanza de datos.
    3.  **Endpoint de Eventos en Middleware:** Crear un endpoint en el middleware que reciba notificaciones de Zeus (vía `Dispo URL` en tiempo real o casi real).
    4.  **Lógica de Mapeo y Envío:** Cuando una llamada se marca como "Venta" (`SALE`), el middleware captura los identificadores de clic (`gclid`, `fbc`, etc.) guardados en el lead y envía el evento de conversión a la API de la plataforma de anuncios correspondiente a través del GTM Server-Side.
*   **Resultado Esperado:** Las campañas de Google y Meta empiezan a optimizarse para **ventas reales** (llamadas convertidas), no solo para leads. El ROAS (Retorno de la Inversión Publicitaria) mejora drásticamente al alimentar los algoritmos con datos de alta calidad.

---

### **Fase 2: El Generador de Landings Inteligente (DCO Básico)**

*   **Objetivo:** Evolucionar el creador de Landing Pages de una herramienta básica a un motor de optimización de conversión (CRO) automatizado.
*   **Acciones Clave:**
    1.  **Testing A/B/n Integrado:** Permitir que la IA genere múltiples variantes de una sección clave (ej. 3 `Hero Sections` con diferentes titulares y copies) para una misma landing page.
    2.  **Implementación de Bandit:** Usar un algoritmo Multi-armed Bandit (empezar con `epsilon-greedy` y evolucionar a `Thompson Sampling` para mayor robustez) para mostrar dinámicamente la variante que mejor convierte, maximizando la tasa de captación de leads en tiempo real.
    3.  **Generación de Imágenes Relevantes:** Sustituir las imágenes placeholder por llamadas reales a una IA de generación de imágenes (como `Stable Diffusion XL` o `Imagen 2`) con prompts optimizados para marketing, asegurando que cada variante tenga una imagen única y persuasiva.
    4.  **Generación de Formularios Dinámicos:** La IA debe poder añadir o quitar campos del formulario según el objetivo de la campaña (ej. menos campos para un lead de baja fricción, más campos para uno de alta cualificación).
*   **Resultado Esperado:** La plataforma no solo crea landings, sino que las optimiza automáticamente, mejorando la tasa de conversión de la página sin intervención humana continua.

---

### **Fase 3: El Motor de Decisión (Core AI Propietario)**

*   **Objetivo:** Implementar la lógica central de IA para la gestión de presupuestos y pujas, moviendo la inteligencia desde las plataformas de anuncios hacia nuestro sistema y creando un "Bid Management System" propietario.
*   **Acciones Clave:**
    1.  **Modelo de Propensión:** Crear un modelo de clasificación (ej. XGBoost o una red neuronal) que prediga la probabilidad de conversión de un lead.
    2.  **Modelo de LTV (Valor de Vida del Cliente):** Desarrollar un modelo de regresión que estime el valor a largo plazo de un cliente.
    3.  **Value-Based Bidding v1:** Implementar una lógica de puja: `Puja = Probabilidad_Conversion * LTV_Estimado * Margen_Objetivo`.
    4.  **Orquestador de Campañas v1:** Crear un microservicio que pueda pausar y reanudar campañas en Google y Meta a través de sus APIs basado en reglas de rendimiento (ej. "pausar si el CPA supera X").
    5.  **Integración Futura (Nota):** Aunque se desarrolle un motor propietario, planificar la posible integración futura con las APIs de Smart Bidding de Google para estrategias híbridas.
*   **Resultado Esperado:** La plataforma toma sus propias decisiones de puja y presupuesto a un nivel básico, optimizando la inversión para maximizar el LTV en lugar del volumen de leads. Control total sobre la estrategia de puja.

---

### **Fase 4: La Orquestación Omnicanal y el Feedback Humano**

*   **Objetivo:** Expandir la automatización más allá de Google/Meta e incorporar la valiosa intuición del equipo humano en el proceso de optimización.
*   **Acciones Clave:**
    1.  **Integración con DSPs:** Desarrollar conectores para plataformas de publicidad programática como The Trade Desk y/o DV360.
    2.  **Panel de "Expert Input":** En la interfaz del CRM, añadir un campo de "Sugerencias del Experto" en las fichas de campaña y cliente para que el equipo pueda aportar su conocimiento.
    3.  **Feature Engineering con Feedback:** Tratar las sugerencias humanas como `features` en los modelos de IA (ej. `has_expert_tip_on_creative=True`).
    4.  **Etiquetado de Llamadas:** Permitir a los managers etiquetar grabaciones de llamadas en Zeus con tags como "argumento_exitoso" o "objecion_clave".
    5.  **NLP para Análisis de Llamadas:** Usar modelos de Procesamiento de Lenguaje Natural (ej. transcripción con `Whisper` + análisis de sentimiento/entidades con `OpenAI Embeddings`) para analizar las transcripciones y extraer patrones de éxito y fracaso.
*   **Resultado Esperado:** El sistema aprende de la experiencia del equipo de ventas, mejorando la calidad de los copies de los anuncios y la efectividad de los argumentarios de los agentes, creando un círculo de retroalimentación virtuoso.

---

### **Fase 5: El Cerebro Creativo y Predictivo (Visión Mejorada)**

*   **Objetivo:** Transformar la plataforma de un optimizador a un estratega proactivo. Que no solo reaccione, sino que **proponga** nuevas vías de crecimiento.
*   **Acciones Clave:**
    1.  **Motor de Generación de Hipótesis:** Desarrollar un agente de IA (usando un LLM avanzado como Gemini) que analice todos los datos de rendimiento y genere nuevas hipótesis de marketing.
        *   *Ejemplo de output:* "He detectado que la audiencia 'Mujeres 25-34 interesadas en ecología' convierte un 40% mejor los fines de semana. **Hipótesis:** Crear una campaña de display con el creativo 'Ahorra en tu factura y ayuda al planeta' y un presupuesto asignado solo para Sábados y Domingos."
    2.  **Testing Automatizado de Hipótesis:** Las hipótesis generadas por la IA se convierten automáticamente en experimentos A/B o en campañas limitadas que el sistema lanza para validarlas.
    3.  **Modelo Predictivo de "Fatiga de Creativo" (Creative Fatigue):** Entrenar un modelo de predicción que, basado en la curva de rendimiento (CTR, CPA), alerte cuando un anuncio está a punto de "quemarse" o dejar de ser efectivo, *antes* de que su rendimiento caiga drásticamente.
    4.  **Generador y Rotador Autónomo de Creativos:** Cuando se predice la fatiga, el sistema automáticamente pausa el anuncio y lo reemplaza con una nueva variante generada por la IA (texto + imagen), manteniendo las campañas siempre frescas y optimizadas.
*   **Resultado Esperado:** La plataforma se convierte en un socio estratégico que descubre nuevas oportunidades de crecimiento de forma autónoma, reduce el desperdicio de presupuesto en anuncios "quemados" y mantiene las campañas siempre en su punto óptimo de rendimiento. **Este es el diferenciador clave para ser la app más vendida del mundo.**
