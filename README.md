# Prácticas PHP

## Universidad Tecnológica de Panamá

**Facultad:** Sistemas Computacionales  
**Carrera:** Licenciatura en Ciberseguridad  
**Estudiante:** Hanna Licona  
**Grupo:** 1S3122  
**Profesora:** Ing. Irina Fong

Repositorio de ejercicios y prácticas desarrolladas en PHP para el laboratorio de Desarrollo Web.

## Descripción

Aplicación web CRUD para la gestión de productos e inventario. Permite registrar, listar, buscar, editar, eliminar y cambiar el estado de disponibilidad de los productos. La interfaz calcula métricas como el total de productos, los disponibles, los agotados y el valor general del inventario.

## Tecnologías utilizadas

- PHP
- MySQL
- PDO
- JavaScript
- HTML5
- Bootstrap 5
- Bootstrap Icons
- SweetAlert2

## Funcionalidades

- Registrar productos con nombre, descripción, precio y cantidad.
- Mostrar el inventario en una tabla dinámica.
- Buscar productos por ID, nombre o descripción.
- Filtrar productos disponibles y agotados.
- Actualizar los datos de un producto.
- Marcar rápidamente un producto como disponible o agotado.
- Eliminar productos con confirmación.
- Mostrar estadísticas del inventario.
- Responder las operaciones del backend en formato JSON.

## Capturas de pantalla

### Panel principal e inventario

Vista del resumen del inventario, el formulario para registrar productos y la tabla con precios, existencias, estados y acciones.

![Panel principal e inventario](imagenes/inventario.png)

### Productos agotados

Ejemplo de productos marcados como agotados: el stock aparece en cero y el estado se refleja en la lista.

![Productos agotados](imagenes/productos-agotados.png)

### Edición de un producto

Formulario de edición con los datos del producto seleccionado y la opción para marcarlo como agotado.

![Edición de un producto](imagenes/editar-producto.png)

### Confirmación de registro

Mensaje de éxito que aparece después de registrar correctamente un producto.

![Confirmación de registro](imagenes/registro-correcto.png)

## Requisitos

- WAMP Server, XAMPP u otro entorno compatible con Apache y PHP.
- PHP 7.4 o superior.
- MySQL o MariaDB.
- Extensión PDO MySQL habilitada.
- Navegador web moderno.

## Instalación y ejecución

1. Clona el repositorio:

   ```bash
   git clone https://github.com/hlemerix/CRUD.git
   ```

2. Coloca la carpeta del proyecto dentro del directorio web de WAMP, por ejemplo:

   ```text
   C:\wamp64\www\crud_productos
   ```

3. Crea una base de datos llamada `crud_productos` e importa la estructura requerida. Puedes ejecutar una instrucción similar a la siguiente:

   ```sql
   CREATE DATABASE IF NOT EXISTS crud_productos
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_general_ci;

   USE crud_productos;

   CREATE TABLE IF NOT EXISTS productos (
     id INT AUTO_INCREMENT PRIMARY KEY,
     nombre VARCHAR(100) NOT NULL,
     descripcion TEXT,
     precio DECIMAL(10,2) NOT NULL,
     cantidad INT NOT NULL DEFAULT 0,
     agotado TINYINT(1) NOT NULL DEFAULT 0
   );
   ```

4. Si tu configuración local usa credenciales distintas, modifica la clase `Conexion` en:

   ```text
   crud_productos/Modelo/conexion.php
   ```

5. Inicia Apache y MySQL desde WAMP.

6. Abre la aplicación en el navegador:

   ```text
   http://localhost/crud_productos/crud_productos/index.html
   ```

## Estructura principal

```text
crud_productos/
├── index.html
├── script.js
├── registrar.php
├── database.sql
└── Modelo/
    ├── conexion.php
    └── Productos.php
```

- `index.html`: interfaz principal de la aplicación.
- `script.js`: manejo dinámico del formulario, filtros, tabla y solicitudes al backend.
- `registrar.php`: controlador que procesa las acciones CRUD.
- `Modelo/conexion.php`: configuración de la conexión PDO con MySQL.
- `Modelo/Productos.php`: operaciones de acceso y modificación de datos.
- `database.sql`: instrucciones de creación de la base de datos y la tabla.
