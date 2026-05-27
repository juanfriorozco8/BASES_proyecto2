# Universidad del Valle de Guatemala
# Facultad de Ingeniería
# Bases de Datos 1
# Proyecto 3: SmartBuy — Seguridad, Roles y Stored Procedures
# Mayo 26 del 2026
# Juan Francisco Orozco Mijangos (24647)

---

## Descripción

SmartBuy es una aplicación web para gestionar el inventario y las ventas de una tienda. El Proyecto 3 extiende el Proyecto 2 incorporando:

- **5 roles** definidos en el DBMS con `CREATE ROLE`, `GRANT` y `REVOKE`
- **5 Stored Procedures** invocados desde el backend
- **ORM (Sequelize)** para operaciones CRUD
- **Autenticación por sesión** con rutas y vistas protegidas por rol

**Stack:** React + Node.js/Express + Sequelize ORM + PostgreSQL + Docker

---

## Levantar el proyecto desde cero

```bash
# 1. Clonar el repositorio y cambiar a la rama del proyecto 3
git clone <https://github.com/juanfriorozco8/BASES_proyecto2>
cd BASES_proyecto2
git checkout proyecto-3

# 2. Copiar variables de entorno
cp .env.example .env

# 3. Limpiar volúmenes anteriores (importante si ya existía el proyecto 2)
docker compose down -v

# 4. Levantar todo
docker compose up --build
```

La app queda disponible en:
- Frontend: http://localhost:3000
- Backend:  http://localhost:4000

---

## Credenciales de base de datos

| Parámetro  | Valor      |
|------------|------------|
| Usuario    | proy3      |
| Contraseña | secret     |
| Base       | tienda_db  |
| Puerto     | 5433       |

---

## Esquema de Roles

Los roles existen en el DBMS creados con `CREATE ROLE`. Los permisos se asignan con `GRANT` y se revocan con `REVOKE` de forma granular por tabla y operación.

### Roles definidos en el DBMS

| Rol DBMS        | Rol en app  | Descripción                         |
|-----------------|-------------|-------------------------------------|
| `rol_gerente`   | `gerente`   | Acceso total a todas las tablas     |
| `rol_vendedor`  | `vendedor`  | Gestión de ventas y clientes        |
| `rol_cajero`    | `cajero`    | Solo procesar y consultar ventas    |
| `rol_bodeguero` | `bodeguero` | Gestión de inventario               |
| `rol_contador`  | `contador`  | Solo lectura para reportes          |

### Permisos por tabla

| Tabla            | gerente | vendedor      | cajero        | bodeguero | contador |
|------------------|---------|---------------|---------------|-----------|----------|
| `categorias`     | CRUD    | SELECT        | SELECT        | CRUD      | SELECT   |
| `proveedores`    | CRUD    | SELECT        | —             | CRUD      | SELECT   |
| `productos`      | CRUD    | SELECT        | SELECT        | CRUD      | SELECT   |
| `clientes`       | CRUD    | CRUD          | SELECT        | —         | SELECT   |
| `ventas`         | CRUD    | SELECT+INSERT | SELECT+INSERT | SELECT    | SELECT   |
| `detalle_ventas` | CRUD    | SELECT+INSERT | SELECT+INSERT | SELECT    | SELECT   |
| `empleados`      | CRUD    | —             | —             | —         | SELECT*  |

> \* `rol_contador` puede ver empleados excepto la columna `password` (revocada con `REVOKE`).

### Vistas protegidas por rol

| Página      | gerente | vendedor | cajero | bodeguero | contador |
|-------------|:-------:|:--------:|:------:|:---------:|:--------:|
| Dashboard   | ✓       | ✓        | ✓      | ✓         | ✓        |
| Productos   | ✓       | ✓        | ✓      | ✓         | ✓        |
| Categorías  | ✓       | —        | —      | ✓         | —        |
| Proveedores | ✓       | —        | —      | ✓         | —        |
| Ventas      | ✓       | ✓        | ✓      | —         | —        |
| Clientes    | ✓       | ✓        | —      | —         | —        |
| Reportes    | ✓       | —        | —      | —         | ✓        |

### Usuarios de prueba (uno por rol)

| Rol        | Email                   | Contraseña |
|------------|-------------------------|------------|
| gerente    | gerente@tienda.gt       | password   |
| vendedor   | vendedor@tienda.gt      | password   |
| cajero     | cajero@tienda.gt        | password   |
| bodeguero  | bodeguero@tienda.gt     | password   |
| contador   | contador@tienda.gt      | password   |

---

## Stored Procedures

Definidos en `database/procedures.sql`, invocados desde el backend.

| Procedure                   | Archivo               | Descripción                                      |
|-----------------------------|-----------------------|--------------------------------------------------|
| `sp_registrar_venta`        | `routes/ventas.js`    | Registra venta. Params OUT, excepción y ROLLBACK |
| `sp_anular_venta`           | `routes/ventas.js`    | Anula venta y restaura stock. ROLLBACK           |
| `sp_upsert_producto`        | `routes/productos.js` | Crea o actualiza producto con validación         |
| `sp_crear_cliente`          | `routes/clientes.js`  | Crea cliente con validación de email duplicado   |
| `sp_reporte_ventas_periodo` | `routes/reportes.js`  | Reporte por rango de fechas con validación       |

---

## Estructura del proyecto

```
BASES_proyecto2/
├── docker-compose.yml
├── .env.example
├── .env
├── .gitignore
├── README.md
├── database/
│   ├── init.sql            DDL + 5 roles con GRANT/REVOKE
│   ├── procedures.sql      5 Stored Procedures
│   └── seed.sql            Datos de prueba + 1 usuario por rol
├── backend/
│   ├── Dockerfile
│   ├── index.js
│   ├── package.json
│   ├── db/
│   │   ├── pool.js         Conexión pg (SQL directo)
│   │   └── sequelize.js    Conexión ORM
│   ├── models/
│   │   ├── Categoria.js
│   │   ├── Proveedor.js
│   │   └── Cliente.js
│   ├── middleware/
│   │   └── auth.js         requireAuth + requireRole(...roles)
│   └── routes/
│       ├── auth.js
│       ├── productos.js
│       ├── clientes.js
│       ├── ventas.js
│       ├── catalogos.js
│       └── reportes.js
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    └── src/
        ├── api.js
        ├── App.js
        ├── index.css
        ├── context/
        │   └── AuthContext.js
        ├── components/
        │   └── Sidebar.js
        └── pages/
            ├── Login.js
            ├── Dashboard.js
            ├── Productos.js
            ├── Clientes.js
            ├── Ventas.js
            ├── Reportes.js
            ├── Categorias.js
            └── Proveedores.js
```
