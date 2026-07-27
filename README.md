# Audios Buenardos 🔊

App sencilla en Next.js para escuchar audios y compartirlos directo a WhatsApp. Incluye un panel de administración (sin login de usuarios, solo contraseña de admin) para subir hasta 20 audios en MP3.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS (paleta de colores cálidos)
- Font Awesome (iconos)
- [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) para guardar los archivos MP3 y la lista de audios (no se usa base de datos)

## Configuración local

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Crea un Blob store en tu proyecto de Vercel (Dashboard → Storage → Create Database → Blob) y copia el token `BLOB_READ_WRITE_TOKEN`. También puedes obtenerlo corriendo `vercel env pull` si ya conectaste el proyecto.

3. Copia `.env.local.example` a `.env.local` y completa:

   ```
   ADMIN_PASSWORD=tu-clave-secreta
   BLOB_READ_WRITE_TOKEN=el-token-de-tu-blob-store
   ```

4. Corre el servidor de desarrollo:

   ```bash
   npm run dev
   ```

5. Abre [http://localhost:3000](http://localhost:3000) para la vista pública y [http://localhost:3000/admin](http://localhost:3000/admin) para administrar audios (te pedirá `ADMIN_PASSWORD`).

## Subir tus primeros audios (carpeta `seed-audios/`)

En vez de subirlos uno por uno desde `/admin`, puedes dejarlos listos en la carpeta [`seed-audios/`](seed-audios) y correr un script que los sube todos de una vez a Vercel Blob:

1. Copia tus archivos `.mp3` dentro de `seed-audios/`.
2. (Opcional) Copia `seed-audios/manifest.example.json` a `seed-audios/manifest.json` y define el nombre y la descripción de cada archivo, usando el nombre del archivo como llave:

   ```json
   {
     "risa-malvada.mp3": {
       "name": "Risa malvada",
       "description": "Para cuando alguien cuenta un chiste malo"
     }
   }
   ```

   Si un archivo no aparece en el manifest, se usa el nombre del archivo como título y la descripción queda vacía (la puedes editar después desde `/admin`).

3. Corre el script (necesita `BLOB_READ_WRITE_TOKEN` en `.env.local`):

   ```bash
   npm run seed
   ```

Los `.mp3` dentro de `seed-audios/` están en `.gitignore`: no se suben al repositorio, solo a Vercel Blob.

## Deploy en Vercel

1. Sube el repo a GitHub (o el proveedor que uses) y conéctalo en Vercel.
2. Agrega un Blob store al proyecto (Storage → Blob) — Vercel configura `BLOB_READ_WRITE_TOKEN` automáticamente.
3. Agrega la variable de entorno `ADMIN_PASSWORD` en Project Settings → Environment Variables.
4. Haz deploy. La cuadrícula de audios y el panel `/admin` funcionan sin base de datos adicional.

## Límites y notas

- Máximo 20 audios guardados a la vez (configurable en `MAX_AUDIOS` dentro de [`lib/audios.ts`](lib/audios.ts)).
- Por ahora solo se aceptan archivos `.mp3`.
- El botón de compartir usa la Web Share API (con el archivo adjunto cuando el navegador lo soporta) y si no está disponible, abre un enlace de WhatsApp (`wa.me`) con el nombre, descripción y enlace del audio.
