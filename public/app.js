/*
  app.js
  ------------------------------------------------------------
  JS del frontend (sin frameworks) para consumir el servicio web.
  - Envía JSON con fetch
  - Muestra el mensaje del servidor en una caja de estado
*/

// Elementos del DOM
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const statusBox = document.getElementById("statusBox");
const statusMessage = document.getElementById("statusMessage");

function setStatus(type, message) {
  // type: "ok" | "error" | "neutral"
  statusBox.classList.remove("ok", "error");
  if (type === "ok") statusBox.classList.add("ok");
  if (type === "error") statusBox.classList.add("error");

  statusMessage.textContent = message;
}

async function postJSON(url, data) {
  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  // Intentamos parsear JSON incluso en errores
  const text = await resp.text();
  const payload = text ? JSON.parse(text) : {};

  return { okHttp: resp.ok, status: resp.status, payload };
}

registerForm.addEventListener("submit", async (ev) => {
  ev.preventDefault();

  // Leemos inputs
  const username = document.getElementById("registerUsername").value;
  const password = document.getElementById("registerPassword").value;

  setStatus("neutral", "Registrando usuario...");

  try {
    const { okHttp, payload } = await postJSON("/api/register", { username, password });

    if (okHttp && payload.ok) {
      setStatus("ok", payload.message || "Registro exitoso.");
      registerForm.reset();
      return;
    }

    setStatus("error", payload.message || "No se pudo registrar.");
  } catch (e) {
    console.error(e);
    setStatus("error", "Error de red o del servidor.");
  }
});

loginForm.addEventListener("submit", async (ev) => {
  ev.preventDefault();

  const username = document.getElementById("loginUsername").value;
  const password = document.getElementById("loginPassword").value;

  setStatus("neutral", "Verificando credenciales...");

  try {
    const { okHttp, payload } = await postJSON("/api/login", { username, password });

    if (okHttp && payload.ok) {
      // Requisito principal: “Autenticación satisfactoria”
      setStatus("ok", payload.message || "Autenticación satisfactoria.");
      loginForm.reset();
      return;
    }

    setStatus("error", payload.message || "Error en la autenticación.");
  } catch (e) {
    console.error(e);
    setStatus("error", "Error de red o del servidor.");
  }
});
