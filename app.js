// app.js
// API de servidor con Node.js + Express que conecta la interfaz con MySQL.
// Semana 8: se agrega registro de usuarios, inicio y cierre de sesión.
const express = require("express");
const mysql = require("mysql2");
const path = require("path");
const crypto = require("crypto"); // módulo propio de Node.js (no hay que instalar nada)

const app = express();
const PUERTO = 3000;

// ---------------------------------------------------------------
// 1. Conexión a MySQL (usuario exclusivo de la aplicación)
// ---------------------------------------------------------------
const db = mysql.createConnection({
  host: "localhost",
  user: "biblioteca_app",
  password: "TU_CONTRASEÑA", // escribir aquí la contraseña real de biblioteca_app
  database: "biblioteca_db",
});

db.connect((err) => {
  if (err) {
    console.error("Error al conectar con MySQL:", err.message);
    return;
  }
  console.log("Conexión a la base de datos MySQL exitosa");

  // Crea la tabla de usuarios si todavía no existe
  const sqlUsuarios = `CREATE TABLE IF NOT EXISTS usuarios (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL,
      usuario VARCHAR(50) NOT NULL UNIQUE,
      clave_hash VARCHAR(200) NOT NULL,
      creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;
  db.query(sqlUsuarios, (e) => {
    if (e) console.error("No se pudo crear la tabla usuarios:", e.message);
    else console.log("Tabla usuarios lista");
  });
});

// ---------------------------------------------------------------
// 2. Contraseñas cifradas y sesiones
// ---------------------------------------------------------------
// La contraseña nunca se guarda tal cual: se guarda "sal:hash" calculado con scrypt.
function cifrarClave(clave) {
  const sal = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(clave, sal, 64).toString("hex");
  return `${sal}:${hash}`;
}

function verificarClave(clave, guardada) {
  const [sal, hash] = String(guardada).split(":");
  if (!sal || !hash) return false;
  const calculado = crypto.scryptSync(clave, sal, 64);
  const original = Buffer.from(hash, "hex");
  return original.length === calculado.length && crypto.timingSafeEqual(original, calculado);
}

// Sesiones en memoria: token -> datos del usuario. Se borran al reiniciar el servidor.
const sesiones = new Map();
const DURACION_SESION = 2 * 60 * 60 * 1000; // 2 horas

function leerCookie(req, nombre) {
  const cookies = req.headers.cookie || "";
  const par = cookies.split(";").map((c) => c.trim()).find((c) => c.startsWith(nombre + "="));
  return par ? decodeURIComponent(par.slice(nombre.length + 1)) : null;
}

function obtenerSesion(req) {
  const token = leerCookie(req, "sid");
  const sesion = token && sesiones.get(token);
  if (!sesion) return null;
  if (Date.now() > sesion.expira) {
    sesiones.delete(token);
    return null;
  }
  return sesion;
}

function crearSesion(res, usuario) {
  const token = crypto.randomBytes(32).toString("hex");
  sesiones.set(token, { id: usuario.id, nombre: usuario.nombre, usuario: usuario.usuario, expira: Date.now() + DURACION_SESION });
  res.setHeader("Set-Cookie", `sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${DURACION_SESION / 1000}`);
}

// Middleware: solo deja pasar si hay sesión iniciada
function requerirSesion(req, res, next) {
  const sesion = obtenerSesion(req);
  if (!sesion) return res.status(401).json({ success: false, message: "Debe iniciar sesión." });
  req.usuario = sesion;
  next();
}

// ---------------------------------------------------------------
// 3. Middleware y archivos estáticos
// ---------------------------------------------------------------
app.use(express.json());

// La página principal solo se muestra con sesión; si no, se envía al login
app.get(["/", "/index.html"], (req, res, next) => {
  if (!obtenerSesion(req)) return res.redirect("/login.html");
  next();
});
// Si ya inició sesión y abre el login, va directo a la aplicación
app.get("/login.html", (req, res, next) => {
  if (obtenerSesion(req)) return res.redirect("/");
  next();
});

app.use(express.static(path.join(__dirname, "public")));

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const USUARIO_VALIDO = /^[a-zA-Z0-9._-]{4,50}$/;

// ---------------------------------------------------------------
// 4. Rutas de usuarios
// ---------------------------------------------------------------
app.post("/api/registro", (req, res) => {
  const { nombre, usuario, clave } = req.body || {};
  if (!nombre || !usuario || !clave) {
    return res.status(400).json({ success: false, message: "Todos los campos son obligatorios." });
  }
  if (nombre.trim().length > 100) {
    return res.status(400).json({ success: false, message: "El nombre es demasiado largo." });
  }
  if (!USUARIO_VALIDO.test(usuario)) {
    return res.status(400).json({ success: false, message: "El usuario debe tener de 4 a 50 caracteres, sin espacios." });
  }
  if (clave.length < 6) {
    return res.status(400).json({ success: false, message: "La contraseña debe tener al menos 6 caracteres." });
  }

  const sql = "INSERT INTO usuarios (nombre, usuario, clave_hash) VALUES (?, ?, ?)";
  db.query(sql, [nombre.trim(), usuario.toLowerCase(), cifrarClave(clave)], (err, resultado) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ success: false, message: "Ese nombre de usuario ya está registrado." });
      }
      console.error(err.message);
      return res.status(500).json({ success: false, message: "Error al registrar el usuario." });
    }
    crearSesion(res, { id: resultado.insertId, nombre: nombre.trim(), usuario: usuario.toLowerCase() });
    console.log("Usuario registrado:", usuario.toLowerCase());
    res.json({ success: true, message: "Cuenta creada con éxito." });
  });
});

app.post("/api/login", (req, res) => {
  const { usuario, clave } = req.body || {};
  if (!usuario || !clave) {
    return res.status(400).json({ success: false, message: "Escriba su usuario y contraseña." });
  }
  db.query("SELECT id, nombre, usuario, clave_hash FROM usuarios WHERE usuario = ?", [usuario.toLowerCase()], (err, filas) => {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ success: false, message: "Error al iniciar sesión." });
    }
    // Mismo mensaje si el usuario no existe o la clave está mal (no se revela cuál falló)
    if (filas.length === 0 || !verificarClave(clave, filas[0].clave_hash)) {
      return res.status(401).json({ success: false, message: "Usuario o contraseña incorrectos." });
    }
    crearSesion(res, filas[0]);
    console.log("Inicio de sesión:", filas[0].usuario);
    res.json({ success: true, message: "Bienvenido, " + filas[0].nombre });
  });
});

app.post("/api/logout", (req, res) => {
  const token = leerCookie(req, "sid");
  if (token) sesiones.delete(token);
  res.setHeader("Set-Cookie", "sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
  res.json({ success: true });
});

app.get("/api/sesion", (req, res) => {
  const sesion = obtenerSesion(req);
  if (!sesion) return res.status(401).json({ success: false });
  res.json({ success: true, nombre: sesion.nombre, usuario: sesion.usuario });
});

// ---------------------------------------------------------------
// 5. Rutas de préstamos (protegidas: requieren sesión)
// ---------------------------------------------------------------
app.post("/api/registrar_prestamo", requerirSesion, (req, res) => {
  const { nombre, titulo, fecha_prestamo, fecha_devolucion } = req.body || {};

  if (!nombre || !titulo || !fecha_prestamo || !fecha_devolucion) {
    return res.status(400).json({ success: false, message: "Todos los campos son obligatorios." });
  }
  if (nombre.length > 100 || titulo.length > 150) {
    return res.status(400).json({ success: false, message: "El nombre o el título son demasiado largos." });
  }
  if (!FECHA.test(fecha_prestamo) || !FECHA.test(fecha_devolucion)) {
    return res.status(400).json({ success: false, message: "Formato de fecha inválido." });
  }
  if (fecha_devolucion < fecha_prestamo) {
    return res.status(400).json({ success: false, message: "La fecha de devolución no puede ser anterior a la de préstamo." });
  }

  const sql = "INSERT INTO prestamos (nombre, titulo, fecha_prestamo, fecha_devolucion) VALUES (?, ?, ?, ?)";
  db.query(sql, [nombre.trim(), titulo.trim(), fecha_prestamo, fecha_devolucion], (err, resultado) => {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ success: false, message: "Error al registrar el préstamo" });
    }
    console.log("Préstamo registrado con éxito, id:", resultado.insertId);
    res.status(200).json({ success: true, message: "Préstamo registrado con éxito" });
  });
});

app.get("/api/prestamos", requerirSesion, (req, res) => {
  const sql = `SELECT id, nombre, titulo,
                 DATE_FORMAT(fecha_prestamo, '%Y-%m-%d')  AS fecha_prestamo,
                 DATE_FORMAT(fecha_devolucion, '%Y-%m-%d') AS fecha_devolucion
               FROM prestamos ORDER BY id DESC`;
  db.query(sql, (err, filas) => {
    if (err) return res.status(500).json({ success: false, message: "Error al consultar los préstamos" });
    res.json({ success: true, data: filas });
  });
});

app.listen(PUERTO, () => console.log(`Servidor en ejecución en http://localhost:${PUERTO}`));
