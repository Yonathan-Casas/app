# Documentación del backend · Hotel Aurea

Fuente funcional: `arquitectura-hotel-aurea.md`. Coordinación con Frontend: `docs/coordinacion/README.md` y `docs/coordinacion/bitacora.md`.

## Índice

| Documento | Responsable | Estado | Propósito |
|---|---|---|---|
| `arquitectura-backend.md` | Orquestador (borrador; revisión pendiente del Arquitecto) | Propuesta | Diagnóstico, versiones, estructura, capas, Prisma 7, instancia PostgreSQL propuesta, propiedad de archivos |
| `seguimiento.md` | Orquestador | Etapa 1–3 en curso | Avances, incidencias, decisiones pendientes y solicitudes de autorización |
| `../coordinacion/propuestas/backend-modelo-datos.md` | Orquestador (borrador; revisión pendiente de Base de Datos) | Propuesta | Entidades, campos, relaciones, estados oficiales, restricciones e índices para revisión conjunta |
| `../coordinacion/propuestas/backend-contratos-api.md` | Orquestador (borrador; revisión pendiente del Arquitecto) | Propuesta | Convenciones HTTP, DTO, endpoints, errores, sesiones para revisión conjunta |
| `../coordinacion/propuestas/backend-permisos.md` | Orquestador (borrador; revisión pendiente del Arquitecto) | Propuesta | Perfiles, claves de permiso y matriz por defecto |

## Reglas de esta carpeta

- La carpeta de implementación del backend será `backend/`. Todavía no existe: crearla e instalar dependencias requiere autorización.
- No se modifica `frontend/**`, `docs/frontend/**`, `.opencode/**`, los archivos raíz, contenedores Docker ni volúmenes de otros proyectos.
- `guia_postgres` pertenece a otro proyecto y no se utiliza de ninguna forma.
- Las propuestas compartidas solo se editan en `docs/coordinacion/propuestas/backend-*.md`; las respuestas de Frontend van en la sección «Revisión del otro equipo» de esos mismos archivos y las discrepancias en `docs/coordinacion/bitacora.md`.
- Ningún contrato se implementa ni se integra con el frontend antes de la aprobación conjunta.
