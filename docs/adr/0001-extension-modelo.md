# ADR 0001: Extensión del modelo relacional para "Caracterizar"

- Estado: Aceptado
- Fecha: 2026-12-15

## Contexto

El modelo original de `reportesbd` (`matReportado`, `materiales`, `usuarios`, `roles`, `ecas`, `cargos`) no contempla
recuperadores, el indicador de bancarización, ni ruta/macroruta de las ECAs. Tampoco garantiza un `consecutivo`
atómico, ni permite invalidar refresh tokens.

## Decisiones

| Cambio | Migración | Justificación |
| --- | --- | --- |
| `ecas.ruta`, `ecas.macroruta` (nullable al crear, obligatorias por API) | `...0002` | Cambio mínimo y aditivo; no rompe consultas existentes. |
| Nueva tabla `recuperadores` (nombre, apellido, cédula, `id_eca`, `bancarizado`, `estado`) | `...0002` | Un recuperador no es un usuario del sistema (no se autentica); mezclarlo en `usuarios` obligaría a columnas nulas y a un perfil falso. |
| Índice único parcial `UQ_recuperadores_cedula_activo` (`WHERE estado = 'ACTIVO'`) | `...0002` | Regla "una cédula no puede tener dos registros activos" garantizada por la BD, permitiendo reactivar históricos inactivos. |
| `cedula` como `varchar(12)` en recuperadores y `bigint` en `usuarios` | `...0002` | Las cédulas pueden superar 2^31-1 y conviene conservar ceros/formato; `bigint` es compatible hacia atrás. |
| Secuencia `matReportado_consecutivo_seq` + PK en `consecutivo` | `...0003` | Generación atómica y concurrente sin bloqueos explícitos. |
| `matReportado.id_recuperador` (nullable, FK) | `...0003` | Trazabilidad de la venta al recuperador sin romper registros existentes. |
| Tabla `refresh_tokens` (`jti`, `id_user`, `expires_at`, `revoked_at`) | `...0004` | Permite logout real y rotación; en memoria se perdería al reiniciar o escalar. |
| Unicidad de `usuarios.usuario`, `usuarios.cedula`, `materiales.codigo`; `NOT NULL` y `CHECK (cantidad > 0, valor > 0)` | `...0004` | Integridad en BD como última línea de defensa frente a validaciones de aplicación. |
| Borrado lógico mediante columna `estado` | `...0002` | Conserva histórico de reportes referenciados. |

## Consecuencias

- Las tablas y columnas originales se conservan; todos los cambios son aditivos o endurecen restricciones.
- Endurecer `NOT NULL` en `0004` falla si existen datos nulos previos; limpiar antes de migrar.
- Cada migración tiene `down()` y se puede reproducir desde cero con `npm run db:setup`.

## Alternativas descartadas

- Extender `usuarios` con `bancarizado`: mezcla dos conceptos distintos y deja columnas nulas para operarios/administradores.
- `SELECT MAX(consecutivo)+1` con bloqueo: más complejo y propenso a contención que una secuencia nativa.
