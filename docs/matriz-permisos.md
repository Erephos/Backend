# Matriz de permisos

Recurso principal: membresías.

| Operación | Sin autenticar | `usuario` | `admin` |
| --- | --- | --- | --- |
| GET listado o detalle | 401 | Permitido | Permitido |
| POST crear | 401 | Permitido | Permitido |
| PUT reemplazar | 401 | 403 | Permitido |
| PATCH actualizar parcialmente | 401 | 403 | Permitido |
| DELETE eliminar | 401 | 403 | Permitido |

Las operaciones PUT, PATCH y DELETE requieren el rol `admin`. La API permite
configurar varios roles autorizados con `permitir("admin", "editor")`.

Las cuentas normales se crean mediante el registro y reciben el rol `usuario`.
Las cuentas administradoras se aprovisionan con `npm run admin:create`, usando
las variables locales `ADMIN_NAME`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`. No se
deben guardar contraseñas de prueba en el repositorio.
