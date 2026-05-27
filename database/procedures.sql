-- ============================================================
-- STORED PROCEDURES
-- Proyecto 3 - Bases de Datos 1 - UVG 2026
-- ============================================================

-- ============================================================
-- SP1: Registrar venta
-- Parámetros OUT: p_venta_id, p_total, p_error
-- Maneja EXCEPTION WHEN OTHERS → ROLLBACK
-- ============================================================
CREATE OR REPLACE FUNCTION sp_registrar_venta(
    p_cliente_id   INT,
    p_empleado_id  INT,
    p_items        JSON,
    OUT p_venta_id INT,
    OUT p_total    NUMERIC,
    OUT p_error    TEXT
)
LANGUAGE plpgsql AS $$
DECLARE
    v_item       JSON;
    v_precio     NUMERIC(10,2);
    v_stock      INT;
    v_nombre     VARCHAR(150);
    v_prod_id    INT;
    v_cantidad   INT;
BEGIN
    p_error    := NULL;
    p_venta_id := NULL;
    p_total    := 0;

    IF NOT EXISTS (SELECT 1 FROM empleados WHERE id = p_empleado_id) THEN
        p_error := 'Empleado ID ' || p_empleado_id || ' no existe';
        RETURN;
    END IF;

    FOR v_item IN SELECT * FROM json_array_elements(p_items) LOOP
        v_prod_id  := (v_item->>'producto_id')::INT;
        v_cantidad := (v_item->>'cantidad')::INT;

        IF v_cantidad <= 0 THEN
            p_error := 'La cantidad debe ser mayor a 0';
            RETURN;
        END IF;

        SELECT precio, stock, nombre
          INTO v_precio, v_stock, v_nombre
          FROM productos
         WHERE id = v_prod_id
           FOR UPDATE;

        IF NOT FOUND THEN
            p_error := 'Producto ID ' || v_prod_id || ' no existe';
            RETURN;
        END IF;

        IF v_stock < v_cantidad THEN
            p_error := 'Stock insuficiente para "' || v_nombre ||
                       '": disponible ' || v_stock ||
                       ', solicitado ' || v_cantidad;
            RETURN;
        END IF;

        p_total := p_total + v_precio * v_cantidad;
    END LOOP;

    INSERT INTO ventas (cliente_id, empleado_id, total, estado)
    VALUES (p_cliente_id, p_empleado_id, p_total, 'completada')
    RETURNING id INTO p_venta_id;

    FOR v_item IN SELECT * FROM json_array_elements(p_items) LOOP
        v_prod_id  := (v_item->>'producto_id')::INT;
        v_cantidad := (v_item->>'cantidad')::INT;

        SELECT precio INTO v_precio FROM productos WHERE id = v_prod_id;

        INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unit)
        VALUES (p_venta_id, v_prod_id, v_cantidad, v_precio);

        UPDATE productos
           SET stock = stock - v_cantidad
         WHERE id = v_prod_id;
    END LOOP;

EXCEPTION WHEN OTHERS THEN
    p_error    := 'Error interno: ' || SQLERRM;
    p_venta_id := NULL;
    p_total    := 0;
    RAISE;
END;
$$;


-- ============================================================
-- SP2: Anular venta y restaurar stock
-- Transacción con ROLLBACK en caso de error
-- ============================================================
CREATE OR REPLACE FUNCTION sp_anular_venta(
    p_venta_id  INT,
    OUT p_ok    BOOLEAN,
    OUT p_error TEXT
)
LANGUAGE plpgsql AS $$
DECLARE
    v_estado VARCHAR(20);
    v_item   RECORD;
BEGIN
    p_ok    := FALSE;
    p_error := NULL;

    SELECT estado INTO v_estado
      FROM ventas
     WHERE id = p_venta_id
       FOR UPDATE;

    IF NOT FOUND THEN
        p_error := 'Venta ID ' || p_venta_id || ' no encontrada';
        RETURN;
    END IF;

    IF v_estado = 'anulada' THEN
        p_error := 'La venta ya está anulada';
        RETURN;
    END IF;

    FOR v_item IN
        SELECT producto_id, cantidad
          FROM detalle_ventas
         WHERE venta_id = p_venta_id
    LOOP
        UPDATE productos
           SET stock = stock + v_item.cantidad
         WHERE id = v_item.producto_id;
    END LOOP;

    UPDATE ventas SET estado = 'anulada' WHERE id = p_venta_id;
    p_ok := TRUE;

EXCEPTION WHEN OTHERS THEN
    p_error := 'Error al anular: ' || SQLERRM;
    p_ok    := FALSE;
    RAISE;
END;
$$;


-- ============================================================
-- SP3: Crear o actualizar producto (upsert)
-- p_id = NULL → INSERT, p_id > 0 → UPDATE
-- ============================================================
CREATE OR REPLACE FUNCTION sp_upsert_producto(
    p_id           INT,
    p_nombre       VARCHAR(150),
    p_descripcion  TEXT,
    p_precio       NUMERIC(10,2),
    p_stock        INT,
    p_stock_minimo INT,
    p_categoria_id INT,
    p_proveedor_id INT,
    OUT p_result_id INT,
    OUT p_error     TEXT
)
LANGUAGE plpgsql AS $$
BEGIN
    p_error     := NULL;
    p_result_id := NULL;

    IF p_nombre IS NULL OR TRIM(p_nombre) = '' THEN
        p_error := 'El nombre del producto es requerido';
        RETURN;
    END IF;

    IF p_precio IS NULL OR p_precio < 0 THEN
        p_error := 'El precio debe ser un número positivo';
        RETURN;
    END IF;

    IF p_stock IS NULL OR p_stock < 0 THEN
        p_error := 'El stock no puede ser negativo';
        RETURN;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM categorias WHERE id = p_categoria_id) THEN
        p_error := 'La categoría ID ' || p_categoria_id || ' no existe';
        RETURN;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM proveedores WHERE id = p_proveedor_id) THEN
        p_error := 'El proveedor ID ' || p_proveedor_id || ' no existe';
        RETURN;
    END IF;

    IF p_id IS NULL THEN
        INSERT INTO productos
            (nombre, descripcion, precio, stock, stock_minimo, categoria_id, proveedor_id)
        VALUES
            (p_nombre, p_descripcion, p_precio, p_stock,
             COALESCE(p_stock_minimo, 5), p_categoria_id, p_proveedor_id)
        RETURNING id INTO p_result_id;
    ELSE
        UPDATE productos SET
            nombre       = p_nombre,
            descripcion  = p_descripcion,
            precio       = p_precio,
            stock        = p_stock,
            stock_minimo = COALESCE(p_stock_minimo, 5),
            categoria_id = p_categoria_id,
            proveedor_id = p_proveedor_id
        WHERE id = p_id
        RETURNING id INTO p_result_id;

        IF NOT FOUND THEN
            p_error := 'Producto ID ' || p_id || ' no encontrado';
            RETURN;
        END IF;
    END IF;

EXCEPTION WHEN OTHERS THEN
    p_error     := 'Error al guardar producto: ' || SQLERRM;
    p_result_id := NULL;
    RAISE;
END;
$$;


-- ============================================================
-- SP4: Crear cliente con validación
-- ============================================================
CREATE OR REPLACE FUNCTION sp_crear_cliente(
    p_nombre    VARCHAR(150),
    p_apellido  VARCHAR(150),
    p_email     VARCHAR(150),
    p_telefono  VARCHAR(20),
    p_direccion TEXT,
    OUT p_id    INT,
    OUT p_error TEXT
)
LANGUAGE plpgsql AS $$
BEGIN
    p_error := NULL;
    p_id    := NULL;

    IF p_nombre IS NULL OR TRIM(p_nombre) = '' THEN
        p_error := 'El nombre es requerido';
        RETURN;
    END IF;

    IF p_apellido IS NULL OR TRIM(p_apellido) = '' THEN
        p_error := 'El apellido es requerido';
        RETURN;
    END IF;

    IF p_email IS NOT NULL AND TRIM(p_email) <> '' THEN
        IF EXISTS (SELECT 1 FROM clientes WHERE email = p_email) THEN
            p_error := 'Ya existe un cliente con ese email';
            RETURN;
        END IF;
    END IF;

    INSERT INTO clientes (nombre, apellido, email, telefono, direccion)
    VALUES (p_nombre, p_apellido,
            NULLIF(TRIM(p_email), ''),
            NULLIF(TRIM(p_telefono), ''),
            NULLIF(TRIM(p_direccion), ''))
    RETURNING id INTO p_id;

EXCEPTION WHEN OTHERS THEN
    p_error := 'Error al crear cliente: ' || SQLERRM;
    p_id    := NULL;
    RAISE;
END;
$$;


-- ============================================================
-- SP5: Reporte de ventas por período
-- ============================================================
CREATE OR REPLACE FUNCTION sp_reporte_ventas_periodo(
    p_fecha_inicio DATE,
    p_fecha_fin    DATE
)
RETURNS TABLE (
    mes            TEXT,
    total_ventas   BIGINT,
    ingresos       NUMERIC,
    promedio_venta NUMERIC,
    venta_maxima   NUMERIC,
    venta_minima   NUMERIC
)
LANGUAGE plpgsql AS $$
BEGIN
    IF p_fecha_inicio IS NULL OR p_fecha_fin IS NULL THEN
        RAISE EXCEPTION 'Las fechas de inicio y fin son requeridas';
    END IF;

    IF p_fecha_inicio > p_fecha_fin THEN
        RAISE EXCEPTION
            'La fecha de inicio (%) debe ser anterior o igual a la fecha fin (%)',
            p_fecha_inicio, p_fecha_fin;
    END IF;

    RETURN QUERY
    SELECT
        TO_CHAR(v.fecha, 'YYYY-MM'),
        COUNT(*)::BIGINT,
        SUM(v.total),
        ROUND(AVG(v.total), 2),
        MAX(v.total),
        MIN(v.total)
    FROM ventas v
    WHERE v.estado = 'completada'
      AND v.fecha::DATE BETWEEN p_fecha_inicio AND p_fecha_fin
    GROUP BY TO_CHAR(v.fecha, 'YYYY-MM')
    ORDER BY 1 DESC;
END;
$$;


-- ============================================================
-- GRANT EXECUTE a los roles
-- (aquí porque las funciones ya existen en este punto)
-- ============================================================

GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO rol_gerente;

GRANT EXECUTE ON FUNCTION
    sp_registrar_venta(INT, INT, JSON),
    sp_anular_venta(INT),
    sp_crear_cliente(VARCHAR, VARCHAR, VARCHAR, VARCHAR, TEXT)
    TO rol_vendedor;

GRANT EXECUTE ON FUNCTION
    sp_registrar_venta(INT, INT, JSON)
    TO rol_cajero;

GRANT EXECUTE ON FUNCTION
    sp_upsert_producto(INT, VARCHAR, TEXT, NUMERIC, INT, INT, INT, INT)
    TO rol_bodeguero;

GRANT EXECUTE ON FUNCTION
    sp_reporte_ventas_periodo(DATE, DATE)
    TO rol_contador;
