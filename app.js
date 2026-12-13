// app.js
// API de servidor con Node.js + Express que conecta la interfaz con MySQL.
const express = require('express');
const mysql = require('mysql2');
const path = require('path');

const app = express();
const port = 3000;

// Configura la conexión a la base de datos
// Cambie estos valores por los de su instalación de MySQL (XAMPP/phpMyAdmin).
const db = mysql.createConnection({
  host: 'localhost',          // Servidor MySQL
  user: 'biblioteca_app',
  password: 'TU_CONTRASEÑA',
  database: 'biblioteca_db'   // Base de datos creada con database.sql
});

// Conéctate a la base de datos
db.connect((err) => {
  if (err) {
    console.error('Error al conectar a la base de datos:', err.message);
    throw err;
  }
  console.log('Conexión a la base de datos MySQL exitosa');
});

// Middleware para analizar el cuerpo de las solicitudes en formato JSON
// (express.json() reemplaza a body-parser, que ya viene incluido en Express 4.16+)
app.use(express.json());

// Sirve los archivos del frontend (index.html, estilos.css, conexion.js)
app.use(express.static(path.join(__dirname, 'public')));

// Validación en el servidor: nunca confiar solo en la validación del navegador
function validarPrestamo({ nombre, titulo, fecha_prestamo, fecha_devolucion }) {
  const formatoFecha = /^\d{4}-\d{2}-\d{2}$/;
  if (!nombre || !titulo || !fecha_prestamo || !fecha_devolucion) {
    return 'Todos los campos son obligatorios';
  }
  if (String(nombre).length > 100 || String(titulo).length > 150) {
    return 'El nombre o el título superan la longitud permitida';
  }
  if (!formatoFecha.test(fecha_prestamo) || !formatoFecha.test(fecha_devolucion)) {
    return 'Formato de fecha inválido (AAAA-MM-DD)';
  }
  if (fecha_devolucion < fecha_prestamo) {
    return 'La fecha de devolución no puede ser anterior a la de préstamo';
  }
  return null;
}

// Ruta para registrar un préstamo de libro (CREATE)
app.post('/api/registrar_prestamo', (req, res) => {
  const { nombre, titulo, fecha_prestamo, fecha_devolucion } = req.body;

  const error = validarPrestamo(req.body);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  // Consulta parametrizada (?) para prevenir inyección SQL
  const sql = 'INSERT INTO prestamos (nombre, titulo, fecha_prestamo, fecha_devolucion) VALUES (?, ?, ?, ?)';
  const values = [nombre.trim(), titulo.trim(), fecha_prestamo, fecha_devolucion];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error al registrar el préstamo:', err.message);
      res.status(500).json({ success: false, message: 'Error al registrar el préstamo' });
    } else {
      console.log('Préstamo registrado con éxito, id:', result.insertId);
      res.status(200).json({ success: true, message: 'Préstamo registrado con éxito', id: result.insertId });
    }
  });
});

// Ruta para consultar los préstamos registrados (READ)
app.get('/api/prestamos', (req, res) => {
  const sql = `SELECT id, nombre, titulo,
                 DATE_FORMAT(fecha_prestamo, '%Y-%m-%d')   AS fecha_prestamo,
                 DATE_FORMAT(fecha_devolucion, '%Y-%m-%d') AS fecha_devolucion
               FROM prestamos
               ORDER BY id DESC`;

  db.query(sql, (err, rows) => {
    if (err) {
      console.error('Error al consultar préstamos:', err.message);
      return res.status(500).json({ success: false, message: 'Error al consultar los préstamos' });
    }
    res.json({ success: true, data: rows });
  });
});

app.listen(port, () => {
  console.log(`Servidor en ejecución en http://localhost:${port}`);
});
