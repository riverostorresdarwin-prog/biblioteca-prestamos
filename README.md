# Registro de Préstamos de Libros — Mi primera aplicación web

Proyecto del taller "Desarrollo y comparto mi primera aplicación web" (Desarrollo de Software Orientado a la Web, UNIMINUTO).
Autor: Darwin Alexis Riveros Torres.

## Tecnologías
- Frontend: HTML5, CSS3, JavaScript (Fetch API)
- Backend: Node.js + Express
- Base de datos: MySQL (administrada con phpMyAdmin / XAMPP)

## Estructura
```
biblioteca-prestamos/
├── app.js            # API REST (Express) y conexión a MySQL
├── package.json      # Dependencias del proyecto
├── database.sql      # Script de creación de la base de datos y tabla
└── public/
    ├── index.html    # Formulario y tabla de préstamos
    ├── estilos.css   # Estilos y diseño receptivo
    └── conexion.js   # Lógica del cliente (validación y fetch)
```

## Cómo ejecutarlo
1. Inicie Apache y MySQL en XAMPP.
2. En phpMyAdmin, pestaña **SQL**, ejecute el contenido de `database.sql`.
3. Revise usuario y contraseña en `app.js` (por defecto `root` sin contraseña).
4. En la terminal de VS Code, dentro de la carpeta del proyecto:
   ```
   npm install
   node app.js
   ```
5. Abra http://localhost:3000 en el navegador.

## Endpoints
| Método | Ruta | Descripción |
|---|---|---|
| POST | /api/registrar_prestamo | Registra un préstamo (JSON) |
| GET | /api/prestamos | Lista los préstamos registrados |
