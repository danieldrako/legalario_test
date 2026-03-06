# LegaLario - Prueba Técnica Fullstack + RPA

Este repositorio contiene la solución completa para la prueba técnica. Está compuesto por un Backend en Python (FastAPI), un Frontend reactivo (Vite + React + Tailwind v4) y un robot automatizado (Playwright).

##  Requisitos Previos
- Python 3.10+
- Node.js 18+

---

##  1. Levantar el Backend (FastAPI)
El backend utiliza SQLite por defecto, por lo que no es necesario instalar Docker ni un motor de base de datos extra.

1. Abre una terminal y navega a la carpeta `/backend`
2. Activa el entorno virtual:
   - Windows: `.\venv\Scripts\activate`
   - Mac/Linux: `source venv/bin/activate`
3. Instala dependencias (si no las has instalado aún):
   `pip install -r requirements.txt` (o el equivalente manual)
4. Ejecuta el servidor:
   `uvicorn main:app --reload`
5. El servidor estará corriendo en **http://localhost:8000**
   *La base de datos `transactions.db` se auto-creará la primera vez.*

---

##  2. Levantar el Frontend (React)
1. Abre una nueva terminal y navega a la carpeta `/frontend`
2. Instala los paquetes:
   `npm install`
3. Inicia el servidor de desarrollo:
   `npm run dev`
4. Abre la URL en el navegador (usualmente **http://localhost:5173**)

---

##  3. Ejecutar el Robot RPA (Playwright)
Este script abre Wikipedia, busca "Derecho internacional", extrae un texto y lo postea al Backend.
Asegúrate de que el backend (Paso 1) esté corriendo antes de ejecutarlo.

1. Abre una terminal en la carpeta `/rpa`
2. Activa el entorno virtual local de esta carpeta:
   - Windows: `.\venv\Scripts\activate`
   - Mac/Linux: `source venv/bin/activate`
3. Instala Playwright si es primera vez:
   `playwright install chromium`
4. Ejecuta el bot:
   `python bot.py`
5. Podrás ver en la consola el paso a paso y revisar el frontend en "Asistente IA" o en los registros de BBDD que el resumen fue ingestando correctamente.

---

## Colección de API
En la raíz de este proyecto encontrarás el archivo `LegaLario_Postman.json`.
Importalo en **Postman** (File > Import) o en **Insomnia** para probar interactivamente todos los endpoints (`POST /transactions/create`, `POST /transactions/async-process`, y `GET /transactions`).
