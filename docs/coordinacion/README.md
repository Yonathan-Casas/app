# Coordinación Frontend – Backend · Hotel Aurea

**Fuente de verdad:** `arquitectura-hotel-aurea.md`, en la raíz del repositorio.
Ese documento prevalece sobre este archivo y sobre cualquier instrucción de agente.

**Estado de este documento:** protocolo propuesto por el Orquestador Frontend el
10 de diciembre de 2026. Falta la conformidad del Orquestador Backend. Si el equipo
backend propone cambios, se acuerdan aquí antes de aplicarlos.

## 1. Reglas

1. Los contratos de API, los datos intercambiados entre frontend y backend, los
   estados compartidos, los roles y permisos y el formato de los errores requieren
   la aprobación de ambos orquestadores. Hasta tenerla son propuestas y no
   autorizan a implementar integraciones que dependan de ellos.
2. Cada propuesta vive en un archivo propio dentro de `propuestas/`. El contenido
   lo escribe únicamente el equipo que la origina. El otro equipo escribe solo en
   la sección «Revisión del otro equipo» de ese archivo.
3. Estados de una propuesta: `Propuesta`, `En revisión`, `Aprobada conjuntamente`
   o `Rechazada`. Solo pasa a `Aprobada conjuntamente` cuando su tabla de
   aprobaciones registra la fecha de ambos orquestadores.
4. Ningún equipo modifica los archivos del otro. Las discrepancias se registran
   en `bitacora.md` y se resuelven antes de continuar con la parte afectada.
5. Los únicos estados válidos son los de la sección 5.1 del documento maestro.
   Toda instrucción de agente que indique otros valores (por ejemplo `Limpieza`,
   `Mantenimiento` o `En progreso`) queda superada por el documento maestro.

## 2. Propiedad de archivos

| Ruta | Responsable |
|---|---|
| `frontend/**` | Equipo frontend |
| `docs/frontend/**` | Equipo frontend |
| `backend/**` | Equipo backend |
| `docs/backend/**` | Equipo backend |
| `docs/coordinacion/**` | Compartido, según las reglas anteriores |
| Raíz del repositorio (`arquitectura-hotel-aurea.md`, `index.html`, `README.md`, `Contexto-proyecto.md`) | Responsable del proyecto |
| `.opencode/**` | Responsable del proyecto |

## 3. Contenido de esta carpeta

- `bitacora.md`: registro de acuerdos, propuestas y bloqueos.
- `propuestas/`: una propuesta por archivo, con el prefijo del equipo que la origina
  (`frontend-…` o `backend-…`).

## 4. Plantilla de propuesta

```markdown
# Propuesta: <tema>

- Equipo que la origina: Frontend | Backend
- Fecha: AAAA-MM-DD
- Estado: Propuesta | En revisión | Aprobada conjuntamente | Rechazada
- Se refiere a: <archivos, módulos o contratos afectados>

## Contenido

## Revisión del otro equipo

## Aprobaciones

| Orquestador | Fecha | Resultado |
|---|---|---|
| Frontend | | Pendiente |
| Backend | | Pendiente |
```
