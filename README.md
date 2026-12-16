# API Reportes de Aprovechamiento (proyectoAWS)

Backend NestJS 11 + TypeScript estricto + PostgreSQL (`reportesbd`) con Clean Architecture, JWT (access + refresh), TypeORM y Swagger.

## Requisitos previos

- Node.js 20+
- PostgreSQL 15+ con la base `reportesbd` ya creada

## Puesta en marcha

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
# Edite .env: DB_PASSWORD y los secretos JWT son obligatorios (la app no arranca sin ellos)
npm run db:setup            # migraciones + seeders (idempotente)
npm run start:dev           # alias: npm run dev
```

Si la base no existe: `createdb -U postgres reportesbd` (o `CREATE DATABASE reportesbd;`).

- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/api/docs`

Comandos útiles: `npm run migration:run`, `migration:revert`, `migration:show`, `seed`, `lint`, `build`.

## Credenciales de prueba (seeders)

| Rol | usuario | clave |
| --- | --- | --- |
| Administrador | `admin1` | `Admin123*` |
| Operario | `operario1` | `Operario123*` |

Recuperadores sembrados (cédula): `1020304050` (bancarizado, ECA Centro), `43123456`, `71234567`, `1037654321`, `98765432`.

## Endpoints

Referencia completa en Swagger (`/api/docs`) y colección en [requests.http](requests.http) (extensión REST Client).
Todos requieren `Authorization: Bearer <access_token>` salvo `POST /auth/login` y `POST /auth/refresh`.

| Módulo | Rutas |
| --- | --- |
| auth | `POST login`, `POST refresh`, `GET profile`, `POST logout` |
| materiales | `GET`, `GET :id`, `POST` (admin), `PUT :id` (admin) |
| usuarios | `GET` (admin), `GET :id`, `GET cedula/:cedula`, `POST` (admin), `PUT :id` (admin) |
| ecas | `GET`, `GET :id`, `POST`, `PUT :id`, `DELETE :id` (lógico, admin) |
| recuperadores | `GET`, `GET :id`, `GET cedula/:cedula`, `POST`, `PUT :id`, `DELETE :id` (lógico, admin) |
| reportes | `POST`, `GET` (filtros `id_mat`, `id_eca`, `desde`, `hasta`), `GET resumen`, `GET :consecutivo` |

Paginación: `?page=1&limit=20` → `{ data, meta: { total, page, limit, totalPages } }`.
Error uniforme: `{ statusCode, message, error, timestamp, path }`.

### Postman

Importe [postman/reportes.postman_collection.json](postman/reportes.postman_collection.json) (Import > File).
Ejecute primero `Auth > Login operario` y `Auth > Login admin`: sus scripts guardan `token`, `refreshToken` y `adminToken`
como variables de la colección, y el resto de requests las usan. `baseUrl` por defecto es `http://localhost:3000/api/v1`.
Ejecute `Logout` al final: invalida el `refreshToken`.

### Ejemplos con curl

Cada comando es independiente y se puede pegar en Postman con `Import > Raw text`. Usan la URL completa (`http://localhost:3000/api/v1`) y las variables de Postman `{{token}}`, `{{adminToken}}` y `{{refreshToken}}`.
Tras importar `Login operario` / `Login admin`, copie `access_token` y `refresh_token` de la respuesta a esas variables (en la colección o en un Environment). Para una ejecución sin copiar nada use la colección de la sección anterior.

#### 1. Login operario

```bash
curl --location 'http://localhost:3000/api/v1/auth/login' \
--header 'Content-Type: application/json' \
--data '{"usuario":"operario1","clave":"Operario123*"}'
```

#### 2. Login admin

```bash
curl --location 'http://localhost:3000/api/v1/auth/login' \
--header 'Content-Type: application/json' \
--data '{"usuario":"admin1","clave":"Admin123*"}'
```

#### 3. Refresh

```bash
curl --location 'http://localhost:3000/api/v1/auth/refresh' \
--header 'Content-Type: application/json' \
--data '{"refresh_token":"{{refreshToken}}"}'
```

#### 4. Perfil

```bash
curl --location 'http://localhost:3000/api/v1/auth/profile' \
--header 'Authorization: Bearer {{token}}'
```

#### 5. Materiales: listar

```bash
curl --location 'http://localhost:3000/api/v1/materiales' \
--header 'Authorization: Bearer {{token}}'
```

#### 6. Materiales: crear (admin)

```bash
curl --location 'http://localhost:3000/api/v1/materiales' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer {{adminToken}}' \
--data '{"codigo":201,"nomMaterial":"Tetra Pak"}'
```

#### 7. ECAs: listar (paginado)

```bash
curl --location 'http://localhost:3000/api/v1/ecas?page=1&limit=20' \
--header 'Authorization: Bearer {{token}}'
```

#### 8. ECAs: crear

```bash
curl --location 'http://localhost:3000/api/v1/ecas' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer {{token}}' \
--data '{"nomEca":"ECA Laureles","direccion":"Cra 70 # 45-10","comuna":"Laureles","categoria":"Clasificación","ruta":"Ruta 6","macroruta":"Macroruta Occidente"}'
```

#### 9. ECAs: eliminación lógica (admin)

```bash
curl --location --request DELETE 'http://localhost:3000/api/v1/ecas/1' \
--header 'Authorization: Bearer {{adminToken}}'
```

#### 10. Recuperadores: listar (paginado)

```bash
curl --location 'http://localhost:3000/api/v1/recuperadores?page=1&limit=20' \
--header 'Authorization: Bearer {{token}}'
```

#### 11. Recuperadores: buscar por cédula (vista Crear Reporte)

```bash
curl --location 'http://localhost:3000/api/v1/recuperadores/cedula/1020304050' \
--header 'Authorization: Bearer {{token}}'
```

#### 12. Recuperadores: crear

```bash
curl --location 'http://localhost:3000/api/v1/recuperadores' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer {{token}}' \
--data '{"nombre":"Pedro","apellido":"Gómez","cedula":"55667788","id_eca":1,"bancarizado":true}'
```

#### 13. Reportes: crear por cédula del recuperador

```bash
curl --location 'http://localhost:3000/api/v1/reportes' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer {{token}}' \
--data '{"id_mat":1,"cantidad":120.5,"valor":60000,"cedula_recuperador":"1020304050"}'
```

#### 14. Reportes: crear por id_eca

```bash
curl --location 'http://localhost:3000/api/v1/reportes' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer {{token}}' \
--data '{"id_mat":2,"cantidad":10,"valor":8000,"id_eca":1,"FechaVenta":"2026-12-14"}'
```

#### 15. Reportes: listar con filtros

```bash
curl --location 'http://localhost:3000/api/v1/reportes?page=1&limit=20&id_eca=1&desde=2026-12-01&hasta=2026-12-31' \
--header 'Authorization: Bearer {{token}}'
```

#### 16. Reportes: resumen

```bash
curl --location 'http://localhost:3000/api/v1/reportes/resumen?desde=2026-12-01&hasta=2026-12-31' \
--header 'Authorization: Bearer {{token}}'
```

#### 17. Reportes: detalle

```bash
curl --location 'http://localhost:3000/api/v1/reportes/1' \
--header 'Authorization: Bearer {{token}}'
```

#### 18. Usuarios: listar (admin)

```bash
curl --location 'http://localhost:3000/api/v1/usuarios?page=1&limit=20' \
--header 'Authorization: Bearer {{adminToken}}'
```

#### 19. Usuarios: buscar por cédula (admin)

```bash
curl --location 'http://localhost:3000/api/v1/usuarios/cedula/1000000002' \
--header 'Authorization: Bearer {{adminToken}}'
```

#### 20. Logout (ejecutar al final: invalida el refresh token)

```bash
curl --location 'http://localhost:3000/api/v1/auth/logout' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer {{token}}' \
--data '{"refresh_token":"{{refreshToken}}"}'
```

## Tests

```bash
npm run test       # unitarios (casos de uso con repositorios mockeados)
npm run test:e2e   # e2e contra PostgreSQL real: requiere .env válido y npm run db:setup
```

## Decisiones de arquitectura

- **TypeORM sobre Prisma**: el modelo ya existe con nombres en camelCase entre comillas y se extiende con SQL explícito;
  las migraciones TypeORM permiten SQL puro (índices parciales, secuencias) y las entidades ORM quedan separadas del dominio con mappers.
- **Clean Architecture**: `domain` (entidades, value objects, errores, puertos de repositorio) sin dependencias de NestJS/ORM;
  `application` (un caso de uso por operación, DTOs, mappers, puertos de hashing/JWT); `infrastructure` (TypeORM, bcrypt, JWT, módulos);
  `presentation` (controllers delgados, guards, filtros, pipes, DTOs con Swagger).
- **SOLID/DI**: los casos de uso dependen de interfaces inyectadas por tokens (`shared/tokens`), registradas en los módulos de infraestructura.
- **Seguridad**: bcrypt, JWT con refresh persistido en `refresh_tokens` (logout real), Helmet, CORS por `FRONTEND_URL`,
  throttling en login, `ValidationPipe` global con whitelist; `clave` nunca se serializa.
- **Consecutivo**: secuencia PostgreSQL (`matReportado_consecutivo_seq`), atómica bajo concurrencia.
- **Extensión del modelo**: ver [ADR 0001](docs/adr/0001-extension-modelo.md).

## CI/CD

`.github/workflows/ci.yml` ejecuta lint, build, tests unitarios, migraciones + seeders y e2e contra un PostgreSQL de servicio en cada push/PR.
