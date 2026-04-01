# Anexo Técnico de Marketing: Generación de Landing Pages con IA

## 1. Visión General

Este documento describe el flujo técnico y la arquitectura detrás del generador de Landing Pages asistido por IA. El objetivo es permitir a los usuarios crear páginas de captación de leads de alta conversión de forma rápida y sencilla, utilizando un prompt de lenguaje natural.

## 2. Componentes Clave

1.  **Frontend (React/Next.js)**:
    *   `LandingPageList.tsx`: Muestra el listado de páginas creadas y permite iniciar la creación de una nueva.
    *   `PageBuilder.tsx`: Es el componente principal de la interfaz de edición. Contiene el `textarea` para el prompt, el panel de secciones y la previsualización.
    *   `LandingPagePreview.tsx`: Renderiza una vista previa en vivo de la página a medida que se edita.

2.  **Backend (Genkit AI Flow)**:
    *   `landing-page-flow.ts`: Orquesta todo el proceso de generación.
    *   `page-schemas.ts`: Define las estructuras de datos (schemas de Zod) para las entradas y salidas de la IA, garantizando un formato consistente.
    *   `image-generation-flow.ts`: Un flujo secundario que se encarga de generar las imágenes para las secciones que lo requieran.

## 3. Flujo de Generación de la Página

```mermaid
sequenceDiagram
    participant User as Usuario
    participant Builder as PageBuilder.tsx
    participant LP_Flow as landing-page-flow.ts
    participant Img_Flow as image-generation-flow.ts
    participant LLM as Modelo de Lenguaje (Gemini)
    participant Imagen as Modelo de Imagen (Imagen 2)

    User->>Builder: Escribe el prompt descriptivo
    User->>Builder: Clic en "Generar con IA"
    Builder->>LP_Flow: Llama a `generateLandingPage(prompt)`
    
    LP_Flow->>LLM: Envía el prompt y el schema de salida
    LLM-->>LP_Flow: Devuelve estructura JSON (sin URLs de imagen)
    
    LP_Flow->>LP_Flow: Itera sobre las secciones generadas
    
    loop Para cada sección con imagePrompt
        LP_Flow->>Img_Flow: Llama a `generateImage(imagePrompt)`
        Img_Flow->>Imagen: Envía el prompt de imagen
        Imagen-->>Img_Flow: Devuelve URL de la imagen (Data URI)
        Img_Flow-->>LP_Flow: Retorna la URL
        LP_Flow->>LP_Flow: Añade la URL al objeto de la sección
    end

    LP_Flow-->>Builder: Devuelve el JSON completo de la página (con URLs)
    Builder->>Builder: Actualiza el estado y re-renderiza la previsualización
    User->>Builder: Ve la página generada
```

## 4. Estructura de Datos (Schemas)

El `PageSectionSchema` es la clave para la consistencia. Define los tipos de secciones (`hero`, `features`, `form`, etc.) y los campos que cada una puede contener (`heading`, `content`, `imageUrl`, etc.).

-   **`imagePrompt`**: Este es un campo de texto generado por el LLM principal. Contiene una descripción concisa y visual de la imagen que necesita la sección.
-   **`imageUrl`**: Este campo **no lo genera el LLM principal**. Es el flujo `landing-page-flow` quien, tras recibir la estructura JSON inicial, utiliza los `imagePrompt` para llamar al `image-generation-flow` y rellena este campo con la URL resultante.

Este desacoplamiento (estructura primero, imágenes después) permite una generación más rápida y modular.

## 5. Integración y Despliegue

-   El componente `PageBuilder` se monta en la ruta `/gestion/marketing/editor/[pageId]`.
-   Las páginas generadas se guardarían en una base de datos (Firestore o similar) asociadas a un `pageId`.
-   Para el despliegue público, se crearía una ruta dinámica en Next.js (ej. `/lp/[slug]`) que recuperaría los datos de la página desde la BBDD y los renderizaría usando el componente `LandingPagePreview`. Esto permitiría que las páginas sean indexadas por los motores de búsqueda.