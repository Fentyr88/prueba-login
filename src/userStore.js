/*
  src/userStore.js
  ------------------------------------------------------------
  Persistencia simple en archivo JSON.
  - Guarda usuarios con contraseña hasheada (passwordHash).
  - Evita complejidad de base de datos para una práctica rápida.

  Estructura del archivo: /data/users.json
    [
      { "id": "...", "username": "juan", "passwordHash": "...", "createdAt": "..." }
    ]
*/

const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "..", "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

// Pequeño candado en memoria para evitar escrituras simultáneas
let writeLock = Promise.resolve();

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(USERS_FILE);
  } catch {
    // Si no existe, lo creamos con un arreglo vacío
    await fs.writeFile(USERS_FILE, JSON.stringify([], null, 2), "utf8");
  }
}

async function readUsers() {
  await ensureStore();
  const raw = await fs.readFile(USERS_FILE, "utf8");

  // Si el archivo está vacío por accidente, lo tratamos como lista vacía
  const parsed = raw.trim().length ? JSON.parse(raw) : [];

  if (!Array.isArray(parsed)) {
    throw new Error("Formato inválido: users.json debe ser un arreglo.");
  }

  return parsed;
}

async function writeUsers(users) {
  await ensureStore();
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

async function findUserByUsername(username) {
  const users = await readUsers();
  return users.find((u) => u.username === username) || null;
}

async function createUser({ username, passwordHash }) {
  // Serializamos escrituras para reducir riesgo de corrupciones
  writeLock = writeLock.then(async () => {
    const users = await readUsers();

    const exists = users.some((u) => u.username === username);
    if (exists) {
      const err = new Error("Usuario ya existe");
      err.code = "USER_EXISTS";
      throw err;
    }

    const user = {
      id: crypto.randomUUID(),
      username,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    users.push(user);
    await writeUsers(users);
    return user;
  });

  return writeLock;
}

module.exports = {
  readUsers,
  findUserByUsername,
  createUser
};
