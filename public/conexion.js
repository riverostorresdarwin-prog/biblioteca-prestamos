// Lógica del cliente: validación, envío con fetch() y listado de préstamos
const form = document.getElementById("prestamoForm");
const mensaje = document.getElementById("mensaje");
const btn = document.getElementById("btnRegistrar");
const cuerpoTabla = document.querySelector("#tablaPrestamos tbody");
const contador = document.getElementById("contador");
const campos = ["nombre", "titulo", "fecha_prestamo", "fecha_devolucion"];

// Si el servidor responde 401 (sin sesión), se vuelve a la página de inicio de sesión
function leerRespuesta(response) {
  if (response.status === 401) {
    window.location.href = "/login.html";
    throw new Error("Sin sesión");
  }
  return response.json();
}

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = tipo; // "exito" o "error" (colores definidos en styles.css)
}

function limpiarErrores() {
  campos.forEach(id => document.getElementById(id).classList.remove("invalido"));
}

function validarFormulario(data) {
  limpiarErrores();
  const vacios = campos.filter(id => !data[id]);
  if (vacios.length > 0) {
    vacios.forEach(id => document.getElementById(id).classList.add("invalido"));
    return "Todos los campos son obligatorios.";
  }
  if (data.fecha_devolucion < data.fecha_prestamo) {
    document.getElementById("fecha_devolucion").classList.add("invalido");
    return "La fecha de devolución no puede ser anterior a la de préstamo.";
  }
  return null;
}

function registrarPrestamo(evento) {
  evento.preventDefault(); // el botón es submit (para usar el estilo del anexo), pero no recarga la página
  const data = {};
  campos.forEach(id => (data[id] = document.getElementById(id).value.trim()));

  const error = validarFormulario(data);
  if (error) {
    mostrarMensaje(error, "error");
    return;
  }

  btn.disabled = true;
  btn.value = "Registrando...";

  fetch("/api/registrar_prestamo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(leerRespuesta)
    .then(result => {
      if (result.success) {
        mostrarMensaje("Préstamo registrado exitosamente.", "exito");
        form.reset();
        prepararFechas();
        cargarPrestamos();
      } else {
        mostrarMensaje(result.message || "No fue posible registrar el préstamo.", "error");
      }
    })
    .catch(() => mostrarMensaje("No fue posible conectar con el servidor.", "error"))
    .finally(() => {
      btn.disabled = false;
      btn.value = "Registrar Préstamo";
    });
}

function cargarPrestamos() {
  fetch("/api/prestamos")
    .then(leerRespuesta)
    .then(respuesta => {
      // La API responde { success: true, data: [...] }
      const prestamos = Array.isArray(respuesta) ? respuesta : (respuesta.data || []);
      cuerpoTabla.innerHTML = "";
      contador.textContent = prestamos.length;
      if (prestamos.length === 0) {
        const fila = cuerpoTabla.insertRow();
        const celda = fila.insertCell();
        celda.colSpan = 5;
        celda.className = "vacio";
        celda.textContent = "Aún no hay préstamos registrados.";
        return;
      }
      prestamos.forEach(p => {
        const fila = cuerpoTabla.insertRow();
        [p.id, p.nombre, p.titulo, p.fecha_prestamo, p.fecha_devolucion].forEach(valor => {
          fila.insertCell().textContent = valor; // textContent evita XSS
        });
      });
    })
    .catch(() => mostrarMensaje("No se pudo cargar el listado de préstamos.", "error"));
}

// Muestra el nombre del usuario que inició sesión en el encabezado
function cargarSesion() {
  fetch("/api/sesion")
    .then(leerRespuesta)
    .then(sesion => {
      document.getElementById("usuarioActual").textContent = sesion.nombre;
      document.getElementById("avatar").textContent = sesion.nombre.trim().charAt(0).toUpperCase();
    })
    .catch(() => {});
}

function cerrarSesion() {
  fetch("/api/logout", { method: "POST" })
    .finally(() => (window.location.href = "/login.html"));
}

function prepararFechas() {
  // Fecha local (toISOString usa la hora UTC y después de las 7 p. m. en Colombia daría el día siguiente)
  const ahora = new Date();
  const hoy = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const fPrestamo = document.getElementById("fecha_prestamo");
  const fDevolucion = document.getElementById("fecha_devolucion");
  fPrestamo.value = hoy;
  fDevolucion.min = hoy;
}

document.getElementById("fecha_prestamo").addEventListener("change", e => {
  document.getElementById("fecha_devolucion").min = e.target.value;
});
campos.forEach(id => document.getElementById(id).addEventListener("input", e => e.target.classList.remove("invalido")));
form.addEventListener("submit", registrarPrestamo);
document.getElementById("btnSalir").addEventListener("click", cerrarSesion);

document.addEventListener("DOMContentLoaded", () => {
  cargarSesion();
  prepararFechas();
  cargarPrestamos();
});
