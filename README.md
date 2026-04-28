# Universidad del Valle de Guatemala
# Facultad de Ingeniería
# Bases de Datos 1 
# Proyecto 2: SmartBuy — Sistema de Inventario y Ventas
# Mayo 5, 2026
# Juan Francisco Orozco Mijangos (24647)

---

## Descripción

SmartBuy es una aplicación web para gestionar el inventario y las ventas de una tienda. Permite registrar productos, clientes, empleados, proveedores y ventas, con reportes en tiempo real y exportación a CSV.

**Stack:** React + Node.js/Express + PostgreSQL + Docker

---

## Levantar el proyecto desde cero

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd BASES_proyecto2

# 2. Copiar el archivo de variables de entorno
cp .env.example .env

# 3. Levantar todo con Docker Compose
docker compose up --build
```

---


## Credenciales de base de datos (fijas)

| Parámetro | Valor      |
|-----------|------------|
| Usuario   | proy2      |
| Contraseña| secret     |
| Base      | tienda_db  |
| Puerto    | 5433       |

---

## Credenciales de la aplicación

| Rol      | Email               | Contraseña |
|----------|---------------------|------------|
| Admin    | admin@tienda.gt     | password   |
| Vendedor | maria@tienda.gt     | password   |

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
│   ├── init.sql         
│   └── seed.sql          
├── backend/
│   ├── Dockerfile
│   ├── index.js         
│   ├── package.json
│   ├── db/
│   │   └── pool.js      
│   ├── middleware/
│   │   └── auth.js       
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

---
