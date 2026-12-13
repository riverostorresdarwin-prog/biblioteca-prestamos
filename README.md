# Registro de Préstamos de Libros — Mi primera aplicación web

Proyecto del taller "Desarrollo y comparto mi primera aplicación web" (Desarrollo de Software Orientado a la Web, UNIMINUTO).
Autor: Darwin Alexis Riveros Torres.

## Tecnologías
- Frontend: HTML5, CSS3, JavaScript (Fetch API)
- Backend: Node.js + Express
- Base de datos: MySQL (administrada con MySQL Workbench)

## Estructura
```
biblioteca-prestamos/
├── app.js            # API REST (Express) y conexión a MySQL
├── package.json      # Dependencias del proyecto
├── database.sql      # Script de creación de la base de datos y tabla
└── public/
    ├── index.html    # Formulario y tabla de préstamos
    ├── styles.css    # Estilos y diseño receptivo
    └── conexion.js   # Lógica del cliente (validación y fetch)
```

## Cómo ejecutarlo
1. Verifique que el servicio MySQL esté iniciado y abra MySQL Workbench.
2. Ejecute el contenido de `database.sql` y luego cree el usuario de la aplicación:
   ```sql
   CREATE USER 'biblioteca_app'@'localhost' IDENTIFIED BY 'TU_CONTRASEÑA';
   GRANT ALL PRIVILEGES ON biblioteca_db.* TO 'biblioteca_app'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. Revise usuario y contraseña en `app.js`.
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

## Semana 8: Personalizando mi desarrollo web

Taller *Personalizando mi desarrollo web*: se creó la hoja de estilos `public/styles.css` siguiendo el anexo DSOWIS_TF8.

- **Parte 1:** código base del anexo (estilos para `form`, `label`, campos de texto y fecha, botón `submit`, `#mensaje` y `h1`).
- **Parte 2:** mejoras propias: variables CSS, encabezado con Flexbox, distribución con CSS Grid, estados `:focus`, `:active` y `:disabled`, mensajes de éxito y error, tabla con filas alternas, diseño adaptable con media queries y `prefers-reduced-motion`.
- El botón pasó a `<input type="submit">` para aplicar el estilo del anexo, y `conexion.js` usa el evento `submit` con `preventDefault()`.
- Se reemplazó `estilos.css` por `styles.css`.
- Probado en computador (`http://localhost:3000`) y en un celular Samsung Galaxy S25 Ultra en la misma red WiFi.
