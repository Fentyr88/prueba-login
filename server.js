/*
  server.js
  ------------------------------------------------------------
  Servicio web de registro e inicio de sesión.

  - POST /api/register  -> registra usuario y guarda contraseña hasheada
  - POST /api/login     -> valida credenciales

  Nota: Para una evidencia académica (SENA), se usa persistencia simple
  en un archivo JSON dentro de /data (sin base de datos).
*/

const path = require("path");
const express = require("express");
const bcrypt = require("bcryptjs");
const { readUsers, createUser, findUserByUsername } = require("./src/userStore");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware: parsea JSON del body
app.use(express.json());

// Sirve el frontend (HTML/CSS/JS) desde /public
app.use(express.static(path.join(__dirname, "public")));

// Helpers de validación (simples y claros)
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeUsername(username) {
  // Normaliza para evitar registros duplicados por mayúsculas/espacios
  return username.trim().toLowerCase();
}

/*
  Endpoint: Registro
  Body esperado:
    { "username": "juan", "password": "123456" }
*/
app.post("/api/register", async (req, res) => {
  try {
    const usernameRaw = req.body?.username;
    const passwordRaw = req.body?.password;

    if (!isNonEmptyString(usernameRaw) || !isNonEmptyString(passwordRaw)) {
      return res.status(400).json({
        ok: false,
        message: "Debe enviar 'username' y 'password' (no vacíos)."
      });
    }

    const username = normalizeUsername(usernameRaw);
    const password = passwordRaw.trim();

    if (username.length < 3) {
      return res.status(400).json({ ok: false, message: "El usuario debe tener mínimo 3 caracteres." });
    }

    if (password.length < 6) {
      return res.status(400).json({ ok: false, message: "La contraseña debe tener mínimo 6 caracteres." });
    }

    const existing = await findUserByUsername(username);
    if (existing) {
      return res.status(409).json({ ok: false, message: "El usuario ya existe. Intenta con otro." });
    }

    // Hash de contraseña (nunca guardar texto plano)
    const passwordHash = await bcrypt.hash(password, 10);

    const created = await createUser({
      username,
      passwordHash
    });

    return res.status(201).json({
      ok: true,
      message: "Registro exitoso.",
      user: { id: created.id, username: created.username, createdAt: created.createdAt }
    });
  } catch (err) {
    console.error("[register] error:", err);
    return res.status(500).json({ ok: false, message: "Error interno del servidor." });
  }
});

/*
  Endpoint: Login
  Body esperado:
    { "username": "juan", "password": "123456" }
*/
app.post("/api/login", async (req, res) => {
  try {
    const usernameRaw = req.body?.username;
    const passwordRaw = req.body?.password;

    if (!isNonEmptyString(usernameRaw) || !isNonEmptyString(passwordRaw)) {
      return res.status(400).json({
        ok: false,
        message: "Debe enviar 'username' y 'password' (no vacíos)."
      });
    }

    const username = normalizeUsername(usernameRaw);
    const password = passwordRaw.trim();

    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ ok: false, message: "Error en la autenticación." });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ ok: false, message: "Error en la autenticación." });
    }

    // Requisito: mensaje de autenticación satisfactoria
    return res.status(200).json({
      ok: true,
      message: "Autenticación satisfactoria.",
      user: { id: user.id, username: user.username }
    });
  } catch (err) {
    console.error("[login] error:", err);
    return res.status(500).json({ ok: false, message: "Error interno del servidor." });
  }
});

// Fallback: si el usuario abre una ruta desconocida desde el navegador,
// devolvemos el index.html (para una experiencia simple tipo SPA)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, async () => {
  // Lectura para asegurar que el archivo exista y esté bien formado
  try {
    const users = await readUsers();
    console.log(`Servidor listo en http://localhost:${PORT} (usuarios en data/users.json: ${users.length})`);
  } catch (e) {
    console.log(`Servidor listo en http://localhost:${PORT} (no se pudo leer users.json aún)`);
  }
});
