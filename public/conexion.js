// conexion.js
// Lógica del lado del cliente: valida el formulario, envía los datos a la API
// (fetch + JSON) y muestra el resultado y el listado de préstamos.

function mostrarMensaje(texto, tipo) {
  const mensajeDiv = document.getElementById("mensaje");
  mensajeDiv.textContent = texto;
  mensajeDiv.className = tipo; // "exito" o "error"
}

// Validación en el navegador antes de enviar
function validarFormulario(datos) {
  const campos = ["nombre", "titulo", "fecha_prestamo", "fecha_devolucion"];
  let valido = true;

  campos.forEach(id => {
    const input = document.getElementById(id);
    const vacio = input.value.trim() === "";
    input.classList.toggle("invalido", vacio);
    if (vacio) valido = false;
  });

  if (!valido) {
    return "Todos los campos son obligatorios.";
  }
  if (datos.fecha_devolucion < datos.fecha_prestamo) {
    document.getElementById("fecha_devolucion").classList.add("invalido");
    return "La fecha de devolución no puede ser anterior a la fecha de préstamo.";
  }
  return null; // sin errores
}

function registrarPrestamo() {
  // Obtener los valores del formulario
  const nombre = document.getElementById("nombre").value.trim();
  const titulo = document.getElementById("titulo").value.trim();
  const fechaPrestamo = document.getElementById("fecha_prestamo").value;
  const fechaDevolucion = document.getElementById("fecha_devolucion").value;

  const data = {
    nombre: nombre,
    titulo: titulo,
    fecha_prestamo: fechaPrestamo,
    fecha_devolucion: fechaDevolucion
  };

  const error = validarFormulario(data);
  if (error) {
    mostrarMensaje(error, "error");
    return;
  }

  const boton = document.getElementById("btnRegistrar");
  boton.disabled = true;
  boton.value = "Registrando...";

  // Enviar los datos a la API del servidor (Node.js + Express)
  fetch('/api/registrar_prestamo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  })
    .then(response => response.json())
    .then(result => {
      // Mostrar un mensaje de éxito o error al usuario
      if (result.success) {
        mostrarMensaje("Préstamo registrado exitosamente.", "exito");
        document.getElementById("prestamoForm").reset();
        cargarPrestamos();
      } else {
        mostrarMensaje(result.message || "Error al registrar el préstamo.", "error");
      }
    })
    .catch(error => {
      console.error('Error:', error);
      mostrarMensaje("No fue posible conectar con el servidor.", "error");
    })
    .finally(() => {
      boton.disabled = false;
      boton.value = "Registrar Préstamo";
    });
}

// Consulta los préstamos guardados y los pinta en la tabla
function cargarPrestamos() {
  const cuerpo = document.querySelector("#tablaPrestamos tbody");

  fetch('/api/prestamos')
    .then(response => response.json())
    .then(result => {
      cuerpo.innerHTML = "";
      if (!result.success || result.data.length === 0) {
        cuerpo.innerHTML = '<tr><td colspan="5" class="vacio">No hay préstamos registrados.</td></tr>';
        return;
      }
      result.data.forEach(p => {
        const fila = document.createElement("tr");
        // textContent evita inyectar HTML (protección contra XSS)
        [p.id, p.nombre, p.titulo, p.fecha_prestamo, p.fecha_devolucion].forEach(valor => {
          const celda = document.createElement("td");
          celda.textContent = valor;
          fila.appendChild(celda);
        });
        cuerpo.appendChild(fila);
      });
    })
    .catch(error => {
      console.error('Error:', error);
      cuerpo.innerHTML = '<tr><td colspan="5" class="vacio">No se pudo cargar el listado.</td></tr>';
    });
}

// Al cargar la página: fecha de hoy por defecto y listado inicial
document.addEventListener("DOMContentLoaded", () => {
  const hoy = new Date().toISOString().slice(0, 10);
  document.getElementById("fecha_prestamo").value = hoy;
  document.getElementById("fecha_devolucion").min = hoy;
  document.getElementById("fecha_prestamo").addEventListener("change", e => {
    document.getElementById("fecha_devolucion").min = e.target.value;
  });
  cargarPrestamos();
});
