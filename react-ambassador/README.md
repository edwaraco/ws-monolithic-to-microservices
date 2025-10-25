# Proyecto React Ambassador

Este proyecto consiste en tres microservicios ejecutándose en contenedores Docker:
- **Admin** - Aplicación React en el puerto 3000
- **Ambassador** - Aplicación React en el puerto 4000
- **Checkout** - Aplicación Next.js en el puerto 5000

Todas las aplicaciones se comunican con una API backend que corre en el puerto 8000.

## Requisitos Previos

- Docker
- Docker Compose
- API backend ejecutándose en el puerto 8000

## Comenzando

### Ejecutar Todos los Servicios

```bash
docker-compose up --build
```

### Ejecutar Servicios Individuales

```bash
# Solo Admin
docker-compose up --build admin

# Solo Ambassador
docker-compose up --build ambassador

# Solo Checkout
docker-compose up --build checkout
```

### Accediendo a las Aplicaciones

- Admin: http://localhost:3000
- Ambassador: http://localhost:4000
- Checkout: http://localhost:5000

## Estructura del Proyecto

```
.
├── docker-compose.yaml
├── react-admin/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
├── react-ambassador/
│   ├── Dockerfile
│   ├── package.json
│   ├── .env
│   └── src/
└── next-checkout/
    ├── Dockerfile
    ├── package.json
    └── pages/
```

## Configuración

### Variables de Entorno

Cada aplicación utiliza variables de entorno para configurar el endpoint de la API:

- **Admin**: `REACT_APP_API_URL=http://localhost:8000/api/admin`
- **Ambassador**: `REACT_APP_API_URL=http://localhost:8000/api/ambassador`
- **Checkout**: `REACT_APP_API_URL=http://localhost:8000/api/checkout`

Estas se configuran en `docker-compose.yaml` y pueden modificarse según sea necesario.

### Comunicación con la API

Las aplicaciones React se ejecutan en el navegador, por lo que las llamadas a la API hacia `http://localhost:8000` se realizan desde tu máquina host, no desde dentro de los contenedores. Esto significa que tu API backend debe estar ejecutándose en tu máquina host en el puerto 8000.

## Detalles de Configuración de Docker

### Correcciones Comunes Aplicadas

#### 1. Montaje de Volúmenes
Cada servicio monta su directorio específico (no el directorio padre):
```yaml
volumes:
  - ./react-ambassador:/app
  - /app/node_modules
```

#### 2. Compatibilidad con PostCSS (Aplicaciones React)
Las aplicaciones React que usan `react-scripts 4.0.3` requieren PostCSS v7. Esto se configura en `package.json`:
```json
"overrides": {
  "postcss": "^7.0.36"
}
```

#### 3. Versión de Node.js
Todos los contenedores usan Node.js 16 para compatibilidad con versiones antiguas de webpack:
```dockerfile
FROM node:16-alpine
```

#### 4. Manejo de Permisos
Los contenedores se ejecutan como el usuario `node` y los archivos se copian con la propiedad adecuada:
```dockerfile
USER node
COPY --chown=node:node package*.json ./
```

#### 5. Vinculación de Red (Next.js)
La aplicación de checkout se vincula a `0.0.0.0` para ser accesible desde fuera del contenedor:
```json
"dev": "next dev -p 5000 -H 0.0.0.0"
```

### Patrón de Dockerfile

Todos los Dockerfiles siguen este patrón:

```dockerfile
FROM node:16-alpine

# Cambiar a usuario node temprano
USER node

WORKDIR /app

# Copiar archivos de paquetes e instalar dependencias como usuario node
COPY --chown=node:node package*.json ./
RUN npm install

# Copiar archivos de la aplicación
COPY --chown=node:node . .

CMD ["npm", "start"]  # o "npm", "run", "dev" para desarrollo
```

## Solución de Problemas

### Puerto Ya en Uso
Si obtienes errores de vinculación de puertos, asegúrate de que no haya otros servicios ejecutándose en los puertos 3000, 4000 o 5000:
```bash
lsof -i :3000
lsof -i :4000
lsof -i :5000
```

### Errores de Permisos Denegados
Si encuentras errores de permisos con volúmenes, asegúrate de que el volumen `node_modules` esté montado correctamente:
```yaml
volumes:
  - ./app-directory:/app
  - /app/node_modules  # Esto previene que node_modules del host sobrescriba el del contenedor
```

### Problemas de Conexión con la API
- Asegúrate de que tu API backend esté ejecutándose en el puerto 8000
- Verifica que los endpoints de la API coincidan: `/api/admin`, `/api/ambassador`, `/api/checkout`
- Verifica que `withCredentials` esté configurado correctamente si usas autenticación

### Errores de PostCSS
Si ves errores relacionados con PostCSS:
1. Asegúrate de que `package.json` tenga configurado el override de PostCSS
2. Reconstruye el contenedor con la bandera `--build`
3. Limpia la caché de Docker si es necesario: `docker-compose build --no-cache`

### La Página de Next.js No Carga
Si la página de checkout se queda cargando:
1. Verifica que Next.js esté vinculado a `0.0.0.0`: revisa la bandera `-H 0.0.0.0` en package.json
2. Revisa los logs del contenedor: `docker-compose logs checkout`

## Flujo de Trabajo de Desarrollo

### Realizando Cambios en el Código

Todos los servicios usan montajes de volúmenes, por lo que los cambios en el código se reflejan inmediatamente:
- Las aplicaciones React (admin/ambassador) usan hot reload
- Next.js (checkout) usa fast refresh

### Instalando Nuevas Dependencias

Al agregar nuevos paquetes npm:
```bash
# Detener el contenedor
docker-compose down

# Instalar el paquete en el host
cd react-ambassador  # o react-admin o next-checkout
npm install <nombre-del-paquete>

# Reconstruir y reiniciar
docker-compose up --build
```

### Ver Logs

```bash
# Todos los servicios
docker-compose logs -f

# Servicio específico
docker-compose logs -f ambassador
```

## Detener Servicios

```bash
# Detener todos los servicios
docker-compose down

# Detener y eliminar volúmenes
docker-compose down -v
```

## Notas

- Todas las aplicaciones React usan `react-scripts 4.0.3` que requiere Node.js 16 y PostCSS v7
- La aplicación de checkout usa Next.js 10.1.3
- Hot reload está habilitado para todas las aplicaciones mediante montajes de volúmenes
- Las credenciales se envían con las peticiones a la API (`withCredentials: true`)

