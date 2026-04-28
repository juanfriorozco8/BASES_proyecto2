-- ============================================================
-- TIENDA DB - DDL completo
-- Proyecto 2 - Bases de Datos 1 - UVG 2026
-- ============================================================

-- Crear usuario si no existe (ya lo crea POSTGRES_USER)
-- Las credenciales fijas: proy2 / secret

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
    rol       VARCHAR(20) NOT NULL DEFAULT 'vendedor' CHECK (rol IN ('admin','vendedor'))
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
    estado       VARCHAR(20) NOT NULL DEFAULT 'completada' CHECK (estado IN ('completada','anulada'))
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
-- ÍNDICES justificados
-- ============================================================

-- Búsquedas frecuentes de productos por categoría
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);

-- Búsquedas de ventas por fecha (reportes)
CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas(fecha);

-- Búsquedas de detalle por venta
CREATE INDEX IF NOT EXISTS idx_detalle_venta ON detalle_ventas(venta_id);

-- Búsqueda de empleados por email (login)
CREATE INDEX IF NOT EXISTS idx_empleados_email ON empleados(email);

-- ============================================================
-- VIEW utilizado por el backend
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

-- VIEW resumen de stock
CREATE OR REPLACE VIEW vista_stock_bajo AS
SELECT
    p.id,
    p.nombre,
    p.stock,
    p.stock_minimo,
    cat.nombre AS categoria,
    prov.nombre AS proveedor
FROM productos p
JOIN categorias cat  ON cat.id = p.categoria_id
JOIN proveedores prov ON prov.id = p.proveedor_id
WHERE p.stock <= p.stock_minimo;
