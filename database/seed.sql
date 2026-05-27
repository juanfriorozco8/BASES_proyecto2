-- ============================================================
-- SEED DATA - Datos de prueba
-- Proyecto 3 - Bases de Datos 1 - UVG 2026
-- ============================================================
-- Contraseña de todos los usuarios de prueba: "password"
-- Hash bcrypt de "password": $2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
-- ============================================================

-- Categorías
INSERT INTO categorias (nombre, descripcion) VALUES
('Electrónica',  'Dispositivos y gadgets electrónicos'),
('Ropa',         'Prendas de vestir para toda la familia'),
('Alimentos',    'Productos alimenticios y bebidas'),
('Hogar',        'Artículos para el hogar y cocina'),
('Deportes',     'Equipos y ropa deportiva'),
('Juguetes',     'Juguetes y juegos para niños'),
('Libros',       'Libros, revistas y material educativo'),
('Herramientas', 'Herramientas y equipos de trabajo'),
('Belleza',      'Cosméticos y cuidado personal'),
('Oficina',      'Material y equipo de oficina');

-- Proveedores
INSERT INTO proveedores (nombre, telefono, email, direccion) VALUES
('TechSupply S.A.',        '2234-5678', 'ventas@techsupply.gt',    'Zona 9, Guatemala City'),
('Modas del Norte',        '7823-4567', 'info@modasnorte.gt',      'Quetzaltenango, GT'),
('Distribuidora Central',  '5512-3344', 'pedidos@distcentral.gt',  'Zona 1, Guatemala City'),
('HomePro GT',             '2345-6789', 'ventas@homepro.gt',       'Zona 11, Guatemala City'),
('SportZone',              '3312-4455', 'contacto@sportzone.gt',   'Mixco, Guatemala'),
('JuguetolAndia',          '4423-5566', 'info@jugueto.gt',         'Villa Nueva, Guatemala'),
('EditorialMaya',          '5534-6677', 'libros@editmaya.gt',      'Antigua Guatemala'),
('HerramientasPro',        '6645-7788', 'ventas@herrapro.gt',      'Escuintla, GT'),
('BellezaTotal',           '7756-8899', 'pedidos@bellezatotal.gt', 'Zona 10, Guatemala City'),
('OficinaMaster',          '8867-9900', 'info@oficinamaster.gt',   'Zona 4, Guatemala City'),
('ElectroGT',              '9978-0011', 'ventas@electrogt.gt',     'Zona 12, Guatemala City'),
('FashionWorld',           '1089-1122', 'moda@fashionworld.gt',    'Zona 15, Guatemala City');

-- ============================================================
-- EMPLEADOS — Un usuario de prueba por cada rol (10 pts rubrica)
-- ============================================================
-- gerente@tienda.gt   / password
-- vendedor@tienda.gt  / password
-- cajero@tienda.gt    / password
-- bodeguero@tienda.gt / password
-- contador@tienda.gt  / password
INSERT INTO empleados (nombre, apellido, cargo, email, password, rol) VALUES
('Carlos',   'Mendez',    'Gerente General',     'gerente@tienda.gt',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'gerente'),
('María',    'González',  'Vendedora Senior',    'vendedor@tienda.gt',  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'vendedor'),
('José',     'López',     'Cajero',              'cajero@tienda.gt',    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'cajero'),
('Ana',      'Pérez',     'Encargada de Bodega', 'bodeguero@tienda.gt', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'bodeguero'),
('Luis',     'Ramírez',   'Contador',            'contador@tienda.gt',  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'contador'),
-- Empleados adicionales necesarios para las ventas del seed
('Sandra',   'Castillo',  'Cajera',              'sandra@tienda.gt',    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'cajero'),
('Roberto',  'Hernández', 'Vendedor',            'roberto@tienda.gt',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'vendedor'),
('Claudia',  'Flores',    'Supervisora',         'claudia@tienda.gt',   '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'gerente');

-- Clientes
INSERT INTO clientes (nombre, apellido, email, telefono, direccion) VALUES
('Pedro',    'Alvarado',  'pedro.alv@gmail.com',   '5511-2233', 'Zona 5, Guatemala City'),
('Laura',    'Méndez',    'laura.m@gmail.com',     '5522-3344', 'Zona 6, Guatemala City'),
('Diego',    'Torres',    'diego.t@gmail.com',     '5533-4455', 'Mixco, Guatemala'),
('Sofía',    'Ruiz',      'sofia.r@gmail.com',     '5544-5566', 'Villa Nueva'),
('Miguel',   'Sánchez',   'miguel.s@gmail.com',    '5555-6677', 'Antigua Guatemala'),
('Valentina','Morales',   'val.morales@gmail.com', '5566-7788', 'Quetzaltenango'),
('Andrés',   'Jiménez',   'andres.j@gmail.com',    '5577-8899', 'Escuintla'),
('Gabriela', 'Vargas',    'gabi.v@gmail.com',      '5588-9900', 'Zona 10, Guatemala'),
('Fernando', 'Castro',    'fer.castro@gmail.com',  '5599-0011', 'Zona 1, Guatemala'),
('Isabella', 'Reyes',     'isa.reyes@gmail.com',   '5600-1122', 'Zona 2, Guatemala'),
('Alejandro','Núñez',     'ale.n@gmail.com',       '5611-2233', 'Zona 7, Guatemala'),
('Camila',   'Ortega',    'cami.o@gmail.com',      '5622-3344', 'Zona 8, Guatemala'),
('Sebastián','Vega',      'seba.v@gmail.com',      '5633-4455', 'Zona 14, Guatemala'),
('Natalia',  'Ríos',      'nat.rios@gmail.com',    '5644-5566', 'Zona 16, Guatemala'),
('Emilio',   'Salazar',   'emi.sal@gmail.com',     '5655-6677', 'Petén, Guatemala'),
('Valeria',  'Medina',    'val.med@gmail.com',     '5666-7788', 'Huehuetenango'),
('Tomás',    'Rojas',     'tomas.r@gmail.com',     '5677-8899', 'Cobán, Guatemala'),
('Daniela',  'Herrera',   'dani.h@gmail.com',      '5688-9900', 'Chimaltenango'),
('Ricardo',  'Ponce',     'ric.p@gmail.com',       '5699-0011', 'Jalapa, Guatemala'),
('Marcela',  'Espinoza',  'mar.esp@gmail.com',     '5700-1122', 'Jutiapa, Guatemala'),
('Héctor',   'Galindo',   'hec.gal@gmail.com',     '5711-2233', 'San Marcos, GT'),
('Patricia', 'Leiva',     'pat.l@gmail.com',       '5722-3344', 'Sololá, GT'),
('Oscar',    'Miranda',   'osc.mir@gmail.com',     '5733-4455', 'Totonicapán, GT'),
('Lucía',    'Barrios',   'lucia.b@gmail.com',     '5744-5566', 'Retalhuleu, GT'),
('Ernesto',  'Gutiérrez', 'ern.gut@gmail.com',     '5755-6677', 'Santa Rosa, GT'),
('Mónica',   'Aguilar',   'mon.ag@gmail.com',      '5766-7788', 'Izabal, GT'),
('Rodrigo',  'Peña',      'rod.p@gmail.com',       '5777-8899', 'Zacapa, GT');

-- Productos
INSERT INTO productos (nombre, descripcion, precio, stock, stock_minimo, categoria_id, proveedor_id) VALUES
('Laptop HP 15"',          'Laptop HP Core i5, 8GB RAM, 256GB SSD',        4500.00, 15,  3,  1, 1),
('Mouse Inalámbrico',      'Mouse óptico inalámbrico 1600 DPI',               85.00, 80,  10, 1, 1),
('Teclado Mecánico',       'Teclado mecánico retroiluminado',                350.00, 40,  8,  1, 11),
('Monitor 24"',            'Monitor Full HD IPS 75Hz',                     1800.00, 12,  3,  1, 11),
('Audífonos Bluetooth',    'Audífonos over-ear con cancelación de ruido',   650.00, 25,  5,  1, 1),
('Camiseta Polo',          'Camiseta polo 100% algodón',                    120.00, 150, 20, 2, 2),
('Jeans Slim Fit',         'Jeans de mezclilla slim fit',                   280.00, 90,  15, 2, 12),
('Vestido Floral',         'Vestido veraniego estampado floral',            320.00, 60,  10, 2, 2),
('Chaqueta Deportiva',     'Chaqueta cortaviento impermeable',              450.00, 35,  8,  2, 12),
('Calcetines Pack x5',     'Pack de 5 pares de calcetines',                  55.00, 200, 30, 2, 2),
('Arroz 5lb',              'Arroz blanco de grano largo',                    28.00, 500, 50, 3, 3),
('Aceite Vegetal 1L',      'Aceite vegetal para cocinar',                    32.00, 300, 40, 3, 3),
('Frijoles Negros 1lb',    'Frijoles negros secos de calidad',               18.00, 400, 60, 3, 3),
('Café Molido 250g',       'Café molido de origen guatemalteco',             65.00, 120, 20, 3, 3),
('Azúcar 2lb',             'Azúcar blanca refinada',                         22.00, 350, 50, 3, 3),
('Sartén Antiadherente',   'Sartén 28cm con recubrimiento antiadherente',  189.00, 45,  8,  4, 4),
('Juego de Ollas',         'Set de 5 ollas de acero inoxidable',            580.00, 20,  4,  4, 4),
('Licuadora 600W',         'Licuadora de alta potencia con 3 velocidades',  320.00, 30,  5,  4, 4),
('Toallas de Baño x2',     'Set de 2 toallas absorbentes 100% algodón',     145.00, 70,  12, 4, 4),
('Colchón Matrimonial',    'Colchón ortopédico 1.40x1.90m',                2800.00, 8,   2,  4, 4),
('Balón de Fútbol',        'Balón de fútbol tamaño 5 oficial',              185.00, 60,  10, 5, 5),
('Raqueta de Tenis',       'Raqueta de tenis para adultos',                 420.00, 25,  5,  5, 5),
('Pesas Ajustables 20kg',  'Set de pesas ajustables hasta 20kg',            890.00, 15,  3,  5, 5),
('Cuerda de Saltar',       'Cuerda de saltar con contador digital',           75.00, 90,  15, 5, 5),
('Mochila Deportiva',      'Mochila 30L impermeable para deporte',          245.00, 50,  10, 5, 5),
('LEGO City 500pcs',       'Set LEGO City con 500 piezas',                  650.00, 30,  5,  6, 6),
('Muñeca Barbie',          'Muñeca Barbie con accesorios',                  195.00, 45,  10, 6, 6),
('Carros Control Remoto',  'Carro de control remoto recargable',            280.00, 20,  4,  6, 6),
('Rompecabezas 1000pcs',   'Rompecabezas de 1000 piezas paisaje',            95.00, 55,  10, 6, 6),
('Libro Sapiens',          'Sapiens: De animales a dioses - Harari',        120.00, 40,  8,  7, 7),
('Atlas de Guatemala',     'Atlas geográfico e histórico de Guatemala',      85.00, 25,  5,  7, 7),
('Cuaderno Universitario', 'Cuaderno rayado 200 hojas',                      35.00, 200, 30, 10,10),
('Destornillador Set',     'Set de 12 destornilladores',                    145.00, 50,  8,  8, 8),
('Taladro Eléctrico',      'Taladro de 600W con accesorios',                680.00, 18,  3,  8, 8),
('Cinta Métrica 5m',       'Cinta métrica de 5 metros',                      45.00, 80,  15, 8, 8),
('Shampoo Profesional',    'Shampoo profesional 500ml',                      89.00, 100, 20, 9, 9),
('Crema Hidratante',       'Crema hidratante facial 50ml',                  135.00, 75,  15, 9, 9),
('Resma de Papel',         'Resma de papel bond A4 500 hojas',               75.00, 150, 25, 10,10),
('Engrapadora',            'Engrapadora metálica de escritorio',              65.00, 60,  10, 10,10),
('USB 32GB',               'Memoria USB 3.0 32GB',                            95.00, 120, 20, 1, 1);

-- ============================================================
-- VENTAS y DETALLE
-- empleado_id 2 = María (vendedor), 3 = José (cajero),
-- empleado_id 4 = Ana (bodeguero), 5 = Luis (contador)
-- empleado_id 1 = Carlos (gerente) para algunas
-- ============================================================
INSERT INTO ventas (cliente_id, empleado_id, fecha, total, estado) VALUES
(1,  2, '2026-01-05 10:30:00', 4585.00, 'completada'),
(2,  3, '2026-01-08 11:45:00', 400.00,  'completada'),
(3,  2, '2026-01-10 14:20:00', 1085.00, 'completada'),
(4,  3, '2026-01-12 09:15:00', 580.00,  'completada'),
(5,  2, '2026-01-15 16:00:00', 845.00,  'completada'),
(6,  3, '2026-01-18 10:00:00', 2800.00, 'completada'),
(7,  2, '2026-01-20 13:30:00', 320.00,  'completada'),
(8,  3, '2026-01-22 11:00:00', 650.00,  'completada'),
(9,  2, '2026-01-25 15:45:00', 189.00,  'completada'),
(10, 3, '2026-01-28 12:30:00', 1450.00, 'completada'),
(11, 2, '2026-02-02 10:15:00', 120.00,  'completada'),
(12, 3, '2026-02-05 14:00:00', 420.00,  'completada'),
(13, 2, '2026-02-08 09:30:00', 890.00,  'completada'),
(14, 3, '2026-02-10 11:20:00', 330.00,  'completada'),
(15, 2, '2026-02-12 16:45:00', 680.00,  'completada'),
(16, 3, '2026-02-15 10:30:00', 245.00,  'completada'),
(17, 2, '2026-02-18 13:00:00', 195.00,  'completada'),
(18, 3, '2026-02-20 14:30:00', 280.00,  'completada'),
(19, 2, '2026-02-22 11:45:00', 95.00,   'completada'),
(20, 3, '2026-02-25 15:00:00', 145.00,  'completada'),
(21, 1, '2026-03-01 10:00:00', 4500.00, 'completada'),
(22, 2, '2026-03-03 12:15:00', 350.00,  'completada'),
(23, 3, '2026-03-05 09:45:00', 89.00,   'completada'),
(24, 1, '2026-03-08 14:20:00', 1800.00, 'completada'),
(25, 2, '2026-03-10 11:30:00', 75.00,   'completada'),
(1,  3, '2026-03-12 10:15:00', 650.00,  'completada'),
(2,  2, '2026-03-15 13:45:00', 120.00,  'anulada'),
(3,  3, '2026-03-18 15:00:00', 320.00,  'completada'),
(4,  2, '2026-03-20 09:30:00', 580.00,  'completada'),
(5,  1, '2026-03-22 12:00:00', 1800.00, 'completada');

-- Detalle de ventas
INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unit) VALUES
(1,  1,  1, 4500.00), (1,  2,  1, 85.00),
(2,  6,  2, 120.00),  (2,  10, 2, 55.00),  (2,  11, 2, 28.00),
(3,  16, 1, 189.00),  (3,  17, 1, 580.00), (3,  11, 3, 28.00), (3,  12, 2, 32.00), (3,  15, 4, 22.00),
(4,  18, 1, 320.00),  (4,  19, 1, 145.00), (4,  13, 5, 18.00), (4,  14, 1, 65.00),
(5,  21, 2, 185.00),  (5,  24, 3, 75.00),  (5,  25, 1, 245.00),
(6,  20, 1, 2800.00),
(7,  8,  1, 320.00),
(8,  5,  1, 650.00),
(9,  16, 1, 189.00),
(10, 3,  1, 350.00),  (10, 2,  2, 85.00),  (10, 14, 1, 65.00), (10, 22, 1, 420.00),
(11, 30, 1, 120.00),
(12, 22, 1, 420.00),
(13, 23, 1, 890.00),
(14, 7,  1, 280.00),  (14, 10, 1, 55.00),
(15, 34, 1, 680.00),
(16, 25, 1, 245.00),
(17, 27, 1, 195.00),
(18, 28, 1, 280.00),
(19, 29, 1, 95.00),
(20, 33, 1, 145.00),
(21, 1,  1, 4500.00),
(22, 3,  1, 350.00),
(23, 36, 1, 89.00),
(24, 4,  1, 1800.00),
(25, 38, 1, 75.00),
(26, 5,  1, 650.00),
(27, 30, 1, 120.00),
(28, 8,  1, 320.00),
(29, 17, 1, 580.00),
(30, 4,  1, 1800.00);

-- Recalcular totales de ventas basado en detalle real
UPDATE ventas v
SET total = (
    SELECT COALESCE(SUM(subtotal), 0)
    FROM detalle_ventas
    WHERE venta_id = v.id
);
