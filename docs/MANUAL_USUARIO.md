# Manual de Usuario — Kanban SENA (Gestión de Tareas Estilo Trello)

> **Evidencia de Producto — SENA (Norma 220501096)**  
> Guía práctica de instalación, puesta en marcha y operación de todas las funcionalidades del tablero Kanban.

---

## 1. Introducción

**Kanban SENA** es una aplicación web de gestión visual de tareas inspirada en Trello. Permite organizar proyectos en **tableros**, dividir el flujo de trabajo en **columnas** (por ejemplo: *Por hacer*, *En progreso*, *Hecho*) y administrar **tarjetas de tarea** con prioridad, descripción y fecha límite, moviéndolas fácilmente entre columnas.

---

## 2. Requisitos Previos e Instalación

### 2.1 Requisitos del Equipo
- Sistema operativo Windows 10/11, macOS o Linux.
- **Docker Desktop** (o Docker Engine + Docker Compose v2) instalado y en ejecución.
- Navegador web moderno (Google Chrome, Microsoft Edge, Firefox o Safari).
- Puertos locales disponibles: `3000` (Frontend), `8080` (API Backend) y `5432` (PostgreSQL).

### 2.2 Pasos de Instalación y Arranque

1. Clona o descarga el repositorio del proyecto y abre una terminal en la carpeta raíz (`trello-sena-eccl/`).
2. Ejecuta el comando de construcción y arranque de los contenedores:

   ```bash
   docker compose up --build
   ```

3. Espera unos segundos hasta verificar en consola que:
   - `kanban-sena-db` está en estado saludable (*healthy*).
   - `kanban-sena-backend` está escuchando en el puerto `8080`.
   - `kanban-sena-frontend` está listo en el puerto `3000`.

`[INSERTAR CAPTURA AQUÍ: Terminal ejecutando docker compose up --build con los tres contenedores activos]`

4. Abre tu navegador e ingresa a: **http://localhost:3000**

---

## 3. Vista Principal del Tablero

Al ingresar a la aplicación, se carga automáticamente el tablero de ejemplo **"Proyecto Certificación SENA"** con sus columnas iniciales (**Por hacer**, **En progreso**, **Hecho**) y tarjetas de demostración.

Elementos principales de la pantalla:
- **Barra superior (`Navbar`):** Selector de tablero actual, botón **Nuevo tablero**, botón **Eliminar** tablero y enlace directo a **API Swagger**.
- **Encabezado del tablero:** Nombre, descripción, resumen de columnas/tarjetas y filtros rápidos por prioridad (**Todas**, **Alta**, **Media**, **Baja**).
- **Área Kanban:** Columnas dispuestas horizontalmente con desplazamiento lateral cuando hay varias columnas.

`[INSERTAR CAPTURA AQUÍ: Vista principal del tablero Kanban cargado con datos iniciales]`

---

## 4. Gestión de Tableros

### 4.1 Seleccionar un Tablero
1. En la barra superior, haz clic en la lista desplegable **Tablero**.
2. Selecciona el tablero que deseas consultar. La aplicación cargará automáticamente sus columnas y tarjetas.

### 4.2 Crear un Nuevo Tablero
1. Haz clic en el botón **+ Nuevo tablero** en la barra superior.
2. Completa el formulario del modal:
   - **Nombre del tablero** *(obligatorio)*.
   - **Descripción** *(opcional)*.
   - Marca o desmarca la casilla **"Crear columnas iniciales (Por hacer, En progreso, Hecho)"**.
3. Haz clic en **Crear tablero**. El nuevo tablero quedará seleccionado de inmediato.

`[INSERTAR CAPTURA AQUÍ: Modal de creación de nuevo tablero]`

### 4.3 Eliminar un Tablero
1. Selecciona el tablero que deseas eliminar.
2. Haz clic en el botón **Eliminar** (ícono de papelera) en la barra superior.
3. Confirma la acción en el diálogo emergente. Se eliminará el tablero junto con todas sus columnas y tarjetas.

---

## 5. Gestión de Columnas

### 5.1 Crear una Columna
1. Desplázate hacia el extremo derecho del tablero.
2. Haz clic en el recuadro punteado **+ Agregar nueva columna**.
3. Escribe el nombre de la columna (por ejemplo, *"En revisión"*) y presiona **Agregar columna**.

`[INSERTAR CAPTURA AQUÍ: Creación de una nueva columna en el tablero]`

### 5.2 Renombrar una Columna
1. En la cabecera de la columna, haz clic en el ícono de **lápiz** (editar).
2. Modifica el título directamente en línea y haz clic en el botón de **confirmar (✓)** (o **✕** para cancelar).

### 5.3 Eliminar una Columna
1. En la cabecera de la columna, haz clic en el ícono de **papelera**.
2. Confirma el aviso. Las columnas restantes conservarán su orden de forma automática.

---

## 6. Gestión de Tarjetas de Tarea

### 6.1 Crear una Nueva Tarjeta
1. En la parte inferior de la columna deseada, haz clic en **+ Agregar tarea**.
2. En el modal **Nueva tarjeta de tarea**, diligencia:
   - **Título** *(obligatorio)*.
   - **Descripción** *(opcional)*.
   - **Prioridad:** *Baja* (verde), *Media* (amarilla) o *Alta* (roja).
   - **Fecha límite** *(opcional)*.
   - **Columna:** preseleccionada con la columna donde hiciste clic.
3. Haz clic en **Crear tarjeta**.

`[INSERTAR CAPTURA AQUÍ: Modal de creación de tarjeta con prioridad y fecha límite]`

### 6.2 Ver Detalle, Editar o Eliminar una Tarjeta
1. Haz clic sobre el título de la tarjeta o sobre el botón **Detalle** en su parte inferior derecha.
2. Modifica cualquiera de sus campos (incluida la columna a la que pertenece) y haz clic en **Guardar cambios**.
3. Para eliminar la tarjeta, haz clic en el botón rojo **Eliminar** en la esquina inferior izquierda del modal y confirma la acción.

`[INSERTAR CAPTURA AQUÍ: Modal de edición de una tarjeta existente]`

---

## 7. Mover Tarjetas entre Columnas

La aplicación ofrece **tres formas** de mover una tarjeta (todas persistidas inmediatamente en PostgreSQL a través de `PATCH /api/tasks/{id}/move`):

1. **Botones rápidos en la tarjeta (`←` / `→`):**
   - Haz clic en la flecha izquierda (`←`) para enviar la tarjeta a la columna anterior.
   - Haz clic en la flecha derecha (`→`) para avanzar la tarjeta a la siguiente columna.
   - Los botones se deshabilitan automáticamente cuando la tarjeta ya está en el primer o último extremo del tablero.
2. **Arrastrar y soltar (*Drag & Drop*):**
   - Mantén presionado el clic sobre cualquier tarjeta y arrástrala hasta soltarla sobre la columna de destino.
3. **Selector de columna en el modal:**
   - Abre el detalle de la tarjeta, cambia el campo **Columna** y presiona **Guardar cambios**.

`[INSERTAR CAPTURA AQUÍ: Tarjeta movida de la columna "Por hacer" a "En progreso"]`

---

## 8. Filtro Rápido por Prioridad

En la esquina superior derecha del encabezado del tablero puedes filtrar las tarjetas visibles haciendo clic en **Todas**, **Alta**, **Media** o **Baja**. Esto permite enfocarse rápidamente en las tareas críticas sin modificar el estado guardado en la base de datos.

`[INSERTAR CAPTURA AQUÍ: Tablero filtrado mostrando únicamente tarjetas de prioridad Alta]`

---

## 9. Verificación de la API con Swagger

Para inspeccionar o probar directamente los endpoints REST del backend:

1. Haz clic en el botón **API Swagger** en la barra superior o ingresa a **http://localhost:8080/swagger**.
2. Expande cualquier endpoint (por ejemplo `GET /api/boards` o `PATCH /api/tasks/{id}/move`), haz clic en **Try it out** y luego en **Execute**.

`[INSERTAR CAPTURA AQUÍ: Interfaz Swagger UI mostrando los endpoints de Boards, Columns y Tasks]`

---

## 10. Solución de Problemas Frecuentes

| Problema | Causa probable | Solución |
| :--- | :--- | :--- |
| La app muestra *"Error de conexión"* | El contenedor `backend` aún está iniciando o fue detenido | Espera unos segundos y haz clic en **Reintentar**, o verifica `docker compose ps`. |
| Puerto `3000`, `8080` o `5432` ocupado | Otro servicio local usa el mismo puerto | Detén el servicio conflictivo o ajusta el mapeo de puertos en `docker-compose.yml`. |
| Se desea restaurar los datos iniciales | Se eliminaron los tableros de demostración | Ejecuta `docker compose down -v && docker compose up --build`. |
