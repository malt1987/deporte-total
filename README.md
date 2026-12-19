# Deporte Total

Tienda online de ropa deportiva hecha con Next.js. Se administra desde `/admin`.

## Variables de entorno
| Variable | Para qué sirve |
|---|---|
| `ADMIN_PASSWORD` | Contraseña para entrar a `/admin` |
| `SESSION_SECRET` | Texto largo y aleatorio para firmar la sesión |
| `BLOB_READ_WRITE_TOKEN` | Lo crea Vercel al conectar un Blob store (guarda fotos y catálogo) |

## Probar en tu computadora
```bash
npm install
cp .env.example .env.local   # llena ADMIN_PASSWORD y SESSION_SECRET
npm run dev
```
Sin `BLOB_READ_WRITE_TOKEN` la tienda muestra el catálogo inicial, pero no guarda cambios.

## Publicar
1. Sube el código a GitHub.
2. En Vercel: Add New > Project > importa el repositorio.
3. Agrega `ADMIN_PASSWORD` y `SESSION_SECRET`.
4. En la pestaña Storage del proyecto: Create > Blob (acceso público) y conéctalo al proyecto.
5. Redeploy. Entra a `tu-dominio/admin`.
