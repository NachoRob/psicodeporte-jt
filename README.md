# José Tomás Robles · Psicólogo Deportivo y Clínico

Sitio web estático y blog autogestionable para `psicodeportejose.cl`.
Usa arquitectura Jamstack basada en Astro, React, CSS puro, Sanity, Formspree y Firebase Hosting.

## Stack

- **Framework:** Astro (SSG).
- **Isla interactiva:** React para el formulario de contacto.
- **Estilos:** CSS puro con design tokens en `src/styles/global.css` y nomenclatura BEM.
- **Tipografía:** Montserrat (400, 500, 600, 700, 800).
- **CMS:** Sanity Studio en `sanity/studio/`.
- **Formulario:** Formspree con envío directo al correo.
- **Hosting:** Firebase Hosting con deploy automático desde GitHub Actions.

## Desarrollo local

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Copia `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```
3. Inicia el servidor local:
   ```bash
   npm run dev
   ```
4. Genera el build de producción:
   ```bash
   npm run build
   ```

## Conexión de servicios

### 1. Formspree (correo)

1. Crea un formulario en Formspree apuntando a `roblesjose01@gmail.com`.
2. Copia el ID del formulario en `PUBLIC_FORMSPREE_ID` dentro de `.env` y en los secrets de GitHub.

### 2. Sanity (blog)

1. Crea un proyecto en Sanity.
2. Configura `PUBLIC_SANITY_PROJECT_ID` en `.env` y en los secrets de GitHub.
3. Entra a `sanity/studio/`, instala dependencias y ejecuta `npm run deploy`.
4. Crea un webhook en Sanity hacia GitHub Actions con el evento `sanity-deploy`.

### 3. Firebase Hosting y GitHub Actions

1. Crea el proyecto `psicodeportejose` en Firebase Console.
2. Genera la cuenta de servicio y guárdala en GitHub como `FIREBASE_SERVICE_ACCOUNT_PSICODEPORTEJOSE`.
3. Agrega los secrets `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET` y `PUBLIC_FORMSPREE_ID` en el repositorio.
4. Haz push a `main` para publicar el sitio en producción.

## Foto de perfil

1. Exporta una foto de José Tomás en alta calidad desde Canva.
2. Guárdala en `public/images/jose-tomas.jpg`.
3. Reemplaza el bloque `.about__portrait-card` en `src/components/QuienSoy.astro` por la etiqueta `<img>`.
