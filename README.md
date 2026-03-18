# Prueba Login (Registro + Inicio de sesión)

## Introducción
Esta mini app full‑stack implementa un **servicio web** para **registro** e **inicio de sesión** usando **Node.js + Express**, con un **frontend estático** (HTML/CSS/JS) responsive y colorido.

El backend expone dos endpoints (`/api/register` y `/api/login`) que reciben **usuario** y **contraseña**. Si la autenticación es correcta, responde con **“Autenticación satisfactoria”**; en caso contrario devuelve **error en la autenticación**.

## Justificación
Este proyecto sirve como evidencia práctica para comprender el flujo completo cliente‑servidor: formularios HTML, consumo de API con `fetch`, validación de datos, manejo de estados y respuestas HTTP.

Además, se aplican buenas prácticas básicas de seguridad para este nivel (por ejemplo, **no guardar contraseñas en texto plano**, sino hasheadas), manteniendo la solución simple mediante persistencia en un archivo JSON.

## Tecnologías
- Backend: Node.js + Express
- Hash de contraseñas: bcryptjs
- Frontend: HTML + CSS + JavaScript (Fetch)

## Estructura del proyecto (monorepo)
- `server.js`: servidor Express y endpoints
- `src/userStore.js`: lectura/escritura en `data/users.json`
- `data/users.json`: “base de datos” en archivo (lista de usuarios)
- `public/index.html`: formularios
- `public/styles.css`: diseño responsive y colorido
- `public/app.js`: consumo del API y mensajes

## Endpoints

### POST /api/register
Body JSON:
```json
{ "username": "juan", "password": "123456" }
```
Respuestas típicas:
- `201`: registro exitoso
- `409`: usuario ya existe
- `400`: datos inválidos

### POST /api/login
Body JSON:
```json
{ "username": "juan", "password": "123456" }
```
Respuestas típicas:
- `200`: `{ "ok": true, "message": "Autenticación satisfactoria." }`
- `401`: `{ "ok": false, "message": "Error en la autenticación." }`

## Cómo ejecutar
Requisitos: tener instalado Node.js (recomendado 18+).

1) Instalar dependencias:
```bash
npm install
```

2) Ejecutar en modo desarrollo (reinicia al guardar):
```bash
npm run dev
```

3) Abrir en el navegador:
`http://localhost:3000`

## Conclusiones
Se implementó un servicio web funcional de registro e inicio de sesión con un frontend amigable, mostrando el flujo completo desde formularios hasta la validación en servidor.

El proyecto queda listo para ampliaciones futuras (base de datos real, tokens, roles), pero en este alcance cumple el objetivo: **autenticación satisfactoria o error** según las credenciales.
