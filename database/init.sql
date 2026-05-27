-- ============================================================
-- TIENDA DB - DDL completo
-- Proyecto 3 - Bases de Datos 1 - UVG 2026
-- ============================================================

-- ============================================================
-- TABLAS
-- ============================================================

CREATE TABLE IF NOT EXISTS categorias (
    id          SERIAL PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    descripcion TEXT
);

CREATE TABLE IF NOT EXISTS proveedores (
    id        SERIAL PRIMARY KEY,
    nombre    VARCHAR(150) NOT NULL,
    telefono  VARCHAR(20),
    email     VARCHAR(150),
    direccion TEXT
);

CREATE TABLE IF NOT EXISTS productos (
    id            SERIAL PRIMARY KEY,
    nombre        VARCHAR(150) NOT NULL,
    descripcion   TEXT,
    precio        NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    stock         INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    stock_minimo  INT NOT NULL DEFAULT 5,
    categoria_id  INT NOT NULL REFERENCES categorias(id),
    proveedor_id  INT NOT NULL REFERENCES proveedores(id),
    creado_en     TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS empleados (
    id        SERIAL PRIMARY KEY,
    nombre    VARCHAR(150) NOT NULL,
    apellido  VARCHAR(150) NOT NULL,
    cargo     VARCHAR(100),
    email     VARCHAR(150) UNIQUE NOT NULL,
    password  VARCHAR(255) NOT NULL,
    rol       VARCHAR(20) NOT NULL DEFAULT 'vendedor'
              CHECK (rol IN ('gerente','vendedor','cajero','bodeguero','contador'))
);

CREATE TABLE IF NOT EXISTS clientes (
    id        SERIAL PRIMARY KEY,
    nombre    VARCHAR(150) NOT NULL,
    apellido  VARCHAR(150) NOT NULL,
    email     VARCHAR(150),
    telefono  VARCHAR(20),
    direccion TEXT
);

CREATE TABLE IF NOT EXISTS ventas (
    id           SERIAL PRIMARY KEY,
    cliente_id   INT REFERENCES clientes(id),
    empleado_id  INT NOT NULL REFERENCES empleados(id),
    fecha        TIMESTAMP DEFAULT NOW(),
    total        NUMERIC(12,2) NOT NULL DEFAULT 0,
    estado       VARCHAR(20) NOT NULL DEFAULT 'completada'
                 CHECK (estado IN ('completada','anulada'))
);

CREATE TABLE IF NOT EXISTS detalle_ventas (
    id          SERIAL PRIMARY KEY,
    venta_id    INT NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
    producto_id INT NOT NULL REFERENCES productos(id),
    cantidad    INT NOT NULL CHECK (cantidad > 0),
    precio_unit NUMERIC(10,2) NOT NULL,
    subtotal    NUMERIC(12,2) GENERATED ALWAYS AS (cantidad * precio_unit) STORED
);

-- ============================================================
-- ÍNDICES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_ventas_fecha        ON ventas(fecha);
CREATE INDEX IF NOT EXISTS idx_detalle_venta       ON detalle_ventas(venta_id);
CREATE INDEX IF NOT EXISTS idx_empleados_email     ON empleados(email);

-- ============================================================
-- VISTAS
-- ============================================================

CREATE OR REPLACE VIEW vista_ventas_detalle AS
SELECT
    v.id            AS venta_id,
    v.fecha,
    v.total,
    v.estado,
    c.nombre || ' ' || c.apellido  AS cliente,
    e.nombre || ' ' || e.apellido  AS empleado,
    p.nombre                       AS producto,
    dv.cantidad,
    dv.precio_unit,
    dv.subtotal,
    cat.nombre                     AS categoria
FROM ventas v
LEFT JOIN clientes c    ON c.id = v.cliente_id
JOIN empleados e        ON e.id = v.empleado_id
JOIN detalle_ventas dv  ON dv.venta_id = v.id
JOIN productos p        ON p.id = dv.producto_id
JOIN categorias cat     ON cat.id = p.categoria_id;

CREATE OR REPLACE VIEW vista_stock_bajo AS
SELECT
    p.id,
    p.nombre,
    p.stock,
    p.stock_minimo,
    cat.nombre  AS categoria,
    prov.nombre AS proveedor
FROM productos p
JOIN categorias cat   ON cat.id = p.categoria_id
JOIN proveedores prov ON prov.id = p.proveedor_id
WHERE p.stock <= p.stock_minimo;

-- ============================================================
-- ROLES EN EL DBMS (Categoría I - 20 pts)
-- Los GRANT EXECUTE sobre funciones van en procedures.sql
-- porque las funciones aún no existen en este punto.
-- ============================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'rol_gerente')
    THEN CREATE ROLE rol_gerente;   END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'rol_vendedor')
    THEN CREATE ROLE rol_vendedor;  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'rol_cajero')
    THEN CREATE ROLE rol_cajero;    END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'rol_bodeguero')
    THEN CREATE ROLE rol_bodeguero; END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'rol_contador')
    THEN CREATE ROLE rol_contador;  END IF;
END
$$;

-- ── rol_gerente: acceso total a tablas ───────────────────────
GRANT SELECT, INSERT, UPDATE, DELETE
    ON categorias, proveedores, productos, empleados,
       clientes, ventas, detalle_ventas
    TO rol_gerente;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO rol_gerente;

-- ── rol_vendedor: ventas y clientes ──────────────────────────
GRANT SELECT ON productos, categorias, proveedores TO rol_vendedor;
GRANT SELECT, INSERT, UPDATE ON ventas, detalle_ventas TO rol_vendedor;
GRANT SELECT, INSERT, UPDATE, DELETE ON clientes TO rol_vendedor;
GRANT USAGE, SELECT ON SEQUENCE
    ventas_id_seq, detalle_ventas_id_seq, clientes_id_seq
    TO rol_vendedor;

-- ── rol_cajero: solo procesar ventas ─────────────────────────
GRANT SELECT ON productos, categorias, clientes TO rol_cajero;
GRANT SELECT, INSERT ON ventas, detalle_ventas TO rol_cajero;
GRANT UPDATE (estado) ON ventas TO rol_cajero;
GRANT USAGE, SELECT ON SEQUENCE
    ventas_id_seq, detalle_ventas_id_seq
    TO rol_cajero;

-- ── rol_bodeguero: gestión de inventario ──────────────────────
GRANT SELECT, INSERT, UPDATE, DELETE
    ON productos, categorias, proveedores
    TO rol_bodeguero;
GRANT SELECT ON ventas, detalle_ventas TO rol_bodeguero;
GRANT USAGE, SELECT ON SEQUENCE
    productos_id_seq, categorias_id_seq, proveedores_id_seq
    TO rol_bodeguero;

-- ── rol_contador: solo lectura para reportes ──────────────────
GRANT SELECT ON categorias, proveedores, productos,
               clientes, ventas, detalle_ventas
    TO rol_contador;
GRANT SELECT (id, nombre, apellido, cargo, email, rol)
    ON empleados TO rol_contador;
REVOKE INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public FROM rol_contador;
