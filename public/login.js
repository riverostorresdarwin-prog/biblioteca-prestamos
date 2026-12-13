// Lógica de la página de acceso: cambiar de pestaña, iniciar sesión y crear cuenta
const formLogin = document.getElementById("formLogin");
const formRegistro = document.getElementById("formRegistro");
const tabLogin = document.getElementById("tabLogin");
const tabRegistro = document.getElementById("tabRegistro");

function mostrar(formulario) {
  const esLogin = formulario === "login";
  formLogin.classList.toggle("oculto", !esLogin);
  formRegistro.classList.toggle("oculto", esLogin);
  tabLogin.classList.toggle("activa", esLogin);
  tabRegistro.classList.toggle("activa", !esLogin);
  tabLogin.setAttribute("aria-selected", esLogin);
  tabRegistro.setAttribute("aria-selected", !esLogin);
  document.getElementById(esLogin ? "loginUsuario" : "regNombre").focus();
}

tabLogin.addEventListener("click", () => mostrar("login"));
tabRegistro.addEventListener("click", () => mostrar("registro"));

// Botón del ojo: muestra u oculta la contraseña
document.querySelectorAll(".ver-clave").forEach((boton) => {
  boton.addEventListener("click", () => {
    const campo = document.getElementById(boton.dataset.para);
    const visible = campo.type === "text";
    campo.type = visible ? "password" : "text";
    boton.classList.toggle("activo", !visible);
    boton.setAttribute("aria-label", visible ? "Mostrar contraseña" : "Ocultar contraseña");
  });
});

function mensaje(id, texto, tipo) {
  const caja = document.getElementById(id);
  caja.textContent = texto;
  caja.className = "mensaje " + tipo;
}

function marcar(ids) {
  document.querySelectorAll(".acceso input").forEach((c) => c.classList.remove("invalido"));
  ids.forEach((id) => document.getElementById(id).classList.add("invalido"));
}

document.querySelectorAll(".acceso input").forEach((c) =>
  c.addEventListener("input", () => c.classList.remove("invalido"))
);

// Envía datos a la API y devuelve la respuesta en JSON
function enviar(url, datos, boton, textoBoton) {
  boton.disabled = true;
  boton.value = "Un momento...";
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  })
    .then((r) => r.json())
    .finally(() => {
      boton.disabled = false;
      boton.value = textoBoton;
    });
}

formLogin.addEventListener("submit", (e) => {
  e.preventDefault();
  const usuario = document.getElementById("loginUsuario").value.trim();
  const clave = document.getElementById("loginClave").value;

  const vacios = [];
  if (!usuario) vacios.push("loginUsuario");
  if (!clave) vacios.push("loginClave");
  marcar(vacios);
  if (vacios.length) return mensaje("mensajeLogin", "Escriba su usuario y contraseña.", "error");

  enviar("/api/login", { usuario, clave }, document.getElementById("btnLogin"), "Entrar")
    .then((r) => {
      if (r.success) {
        mensaje("mensajeLogin", r.message, "exito");
        window.location.href = "/";
      } else {
        marcar(["loginClave"]);
        mensaje("mensajeLogin", r.message, "error");
      }
    })
    .catch(() => mensaje("mensajeLogin", "No fue posible conectar con el servidor.", "error"));
});

formRegistro.addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = document.getElementById("regNombre").value.trim();
  const usuario = document.getElementById("regUsuario").value.trim();
  const clave = document.getElementById("regClave").value;
  const clave2 = document.getElementById("regClave2").value;

  const vacios = [];
  if (!nombre) vacios.push("regNombre");
  if (!usuario) vacios.push("regUsuario");
  if (!clave) vacios.push("regClave");
  if (!clave2) vacios.push("regClave2");
  marcar(vacios);
  if (vacios.length) return mensaje("mensajeRegistro", "Todos los campos son obligatorios.", "error");

  if (!/^[a-zA-Z0-9._-]{4,50}$/.test(usuario)) {
    marcar(["regUsuario"]);
    return mensaje("mensajeRegistro", "El usuario debe tener de 4 a 50 caracteres, sin espacios.", "error");
  }
  if (clave.length < 6) {
    marcar(["regClave"]);
    return mensaje("mensajeRegistro", "La contraseña debe tener al menos 6 caracteres.", "error");
  }
  if (clave !== clave2) {
    marcar(["regClave2"]);
    return mensaje("mensajeRegistro", "Las contraseñas no coinciden.", "error");
  }

  enviar("/api/registro", { nombre, usuario, clave }, document.getElementById("btnRegistro"), "Crear cuenta")
    .then((r) => {
      if (r.success) {
        mensaje("mensajeRegistro", r.message, "exito");
        window.location.href = "/";
      } else {
        if (r.message && r.message.includes("usuario")) marcar(["regUsuario"]);
        mensaje("mensajeRegistro", r.message, "error");
      }
    })
    .catch(() => mensaje("mensajeRegistro", "No fue posible conectar con el servidor.", "error"));
});
