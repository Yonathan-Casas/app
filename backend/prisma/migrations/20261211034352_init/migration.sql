-- CreateEnum
CREATE TYPE "EstadoReservacion" AS ENUM ('Pendiente de llegada', 'En estancia', 'Finalizada', 'Cancelada');

-- CreateEnum
CREATE TYPE "EstadoHabitacion" AS ENUM ('Disponible', 'Ocupada', 'En limpieza', 'En mantenimiento');

-- CreateEnum
CREATE TYPE "EstadoTarea" AS ENUM ('Pendiente', 'En proceso', 'Completada');

-- CreateEnum
CREATE TYPE "ModalidadServicio" AS ENUM ('Por persona', 'Por noche', 'Por habitación', 'Por solicitud');

-- CreateEnum
CREATE TYPE "TipoOperacion" AS ENUM ('Limpieza', 'Mantenimiento');

-- CreateEnum
CREATE TYPE "Perfil" AS ENUM ('Administrador', 'Recepcionista', 'Limpieza', 'Mantenimiento');

-- CreateEnum
CREATE TYPE "MetodoPago" AS ENUM ('Efectivo', 'Tarjeta de débito', 'Tarjeta de crédito', 'Transferencia');

-- CreateEnum
CREATE TYPE "EfectoPermiso" AS ENUM ('CONCEDER', 'REVOCAR');

-- CreateEnum
CREATE TYPE "TipoNotificacion" AS ENUM ('Llegada del día', 'Salida pendiente', 'Habitación que requiere limpieza', 'Mantenimiento pendiente', 'Reservación próxima');

-- CreateTable
CREATE TABLE "roles" (
    "id" SERIAL NOT NULL,
    "nombre" "Perfil" NOT NULL,
    "descripcion" VARCHAR(255),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permisos" (
    "id" SERIAL NOT NULL,
    "clave" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(255) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "permisos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rol_permiso" (
    "rol_id" INTEGER NOT NULL,
    "permiso_id" INTEGER NOT NULL,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rol_permiso_pkey" PRIMARY KEY ("rol_id","permiso_id")
);

-- CreateTable
CREATE TABLE "usuario_permiso" (
    "usuario_id" INTEGER NOT NULL,
    "permiso_id" INTEGER NOT NULL,
    "efecto" "EfectoPermiso" NOT NULL,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "usuario_permiso_pkey" PRIMARY KEY ("usuario_id","permiso_id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nombre_completo" VARCHAR(150) NOT NULL,
    "nombre_usuario" VARCHAR(60) NOT NULL,
    "correo_electronico" VARCHAR(150),
    "hash_contrasena" VARCHAR(255) NOT NULL,
    "debe_cambiar_contrasena" BOOLEAN NOT NULL DEFAULT true,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "rol_id" INTEGER NOT NULL,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesiones" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "token_hash" VARCHAR(255) NOT NULL,
    "creada_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultima_actividad" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expira_en" TIMESTAMPTZ(3) NOT NULL,
    "revocada_en" TIMESTAMPTZ(3),
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "sesiones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "huespedes" (
    "id" SERIAL NOT NULL,
    "nombre_completo" VARCHAR(150) NOT NULL,
    "telefono" VARCHAR(30) NOT NULL,
    "correo" VARCHAR(150),
    "tipo_documento" VARCHAR(50),
    "numero_documento" VARCHAR(60),
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "huespedes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipos_habitacion" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(500),
    "capacidad_maxima" INTEGER NOT NULL,
    "tarifa_noche" DECIMAL(12,2) NOT NULL,
    "caracteristicas" JSONB,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "tipos_habitacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "habitaciones" (
    "id" SERIAL NOT NULL,
    "numero" VARCHAR(20) NOT NULL,
    "tipo_habitacion_id" INTEGER NOT NULL,
    "estado_operativo" "EstadoHabitacion" NOT NULL DEFAULT 'Disponible',
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "habitaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservaciones" (
    "id" SERIAL NOT NULL,
    "folio" VARCHAR(20) NOT NULL,
    "huesped_id" INTEGER NOT NULL,
    "habitacion_id" INTEGER NOT NULL,
    "fecha_entrada" DATE NOT NULL,
    "fecha_salida" DATE NOT NULL,
    "cantidad_huespedes" INTEGER NOT NULL,
    "tarifa_por_noche_acordada" DECIMAL(12,2) NOT NULL,
    "total_acordado" DECIMAL(12,2) NOT NULL,
    "estado" "EstadoReservacion" NOT NULL DEFAULT 'Pendiente de llegada',
    "motivo_cancelacion" VARCHAR(500),
    "cancelada_en" TIMESTAMPTZ(3),
    "creada_por_id" INTEGER NOT NULL,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "reservaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservacion_servicios" (
    "id" SERIAL NOT NULL,
    "reservacion_id" INTEGER NOT NULL,
    "servicio_id" INTEGER NOT NULL,
    "nombre_servicio" VARCHAR(150) NOT NULL,
    "modalidad_cobro" "ModalidadServicio" NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "precio_acordado" DECIMAL(12,2) NOT NULL,
    "importe" DECIMAL(12,2) NOT NULL,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reservacion_servicios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "servicios" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(150) NOT NULL,
    "descripcion" VARCHAR(500),
    "precio" DECIMAL(12,2) NOT NULL,
    "modalidad" "ModalidadServicio" NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "servicios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estancias" (
    "id" SERIAL NOT NULL,
    "reservacion_id" INTEGER NOT NULL,
    "check_in_en" TIMESTAMPTZ(3) NOT NULL,
    "check_out_en" TIMESTAMPTZ(3),
    "usuario_check_in_id" INTEGER NOT NULL,
    "usuario_check_out_id" INTEGER,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "estancias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historial_reservaciones" (
    "id" SERIAL NOT NULL,
    "reservacion_id" INTEGER NOT NULL,
    "descripcion" VARCHAR(500) NOT NULL,
    "valores_anteriores" JSONB,
    "valores_nuevos" JSONB,
    "fecha_hora" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario_id" INTEGER NOT NULL,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "historial_reservaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagos" (
    "id" SERIAL NOT NULL,
    "reservacion_id" INTEGER NOT NULL,
    "importe" DECIMAL(12,2) NOT NULL,
    "fecha_hora" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario_responsable_id" INTEGER NOT NULL,
    "metodo_pago" "MetodoPago" NOT NULL,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "pagos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cargos_extraordinarios" (
    "id" SERIAL NOT NULL,
    "reservacion_id" INTEGER NOT NULL,
    "descripcion" VARCHAR(500) NOT NULL,
    "importe" DECIMAL(12,2) NOT NULL,
    "fecha_hora" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario_id" INTEGER NOT NULL,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cargos_extraordinarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tareas" (
    "id" SERIAL NOT NULL,
    "habitacion_id" INTEGER NOT NULL,
    "tipo_operacion" "TipoOperacion" NOT NULL,
    "responsable_id" INTEGER,
    "fecha" DATE NOT NULL,
    "observaciones" VARCHAR(1000),
    "estado" "EstadoTarea" NOT NULL DEFAULT 'Pendiente',
    "creada_por_id" INTEGER NOT NULL,
    "completada_en" TIMESTAMPTZ(3),
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "tareas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notificaciones" (
    "id" SERIAL NOT NULL,
    "tipo" "TipoNotificacion" NOT NULL,
    "titulo" VARCHAR(150) NOT NULL,
    "detalle" VARCHAR(500),
    "fecha_hora" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leida" BOOLEAN NOT NULL DEFAULT false,
    "usuario_id" INTEGER,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "notificaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auditoria" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER,
    "accion" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(1000) NOT NULL,
    "entidad" VARCHAR(60) NOT NULL,
    "entidad_id" INTEGER,
    "fecha_hora" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "detalles" JSONB,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuracion_hotel" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(150) NOT NULL,
    "logotipo_ruta" VARCHAR(255),
    "direccion" VARCHAR(255),
    "telefono" VARCHAR(30),
    "correo" VARCHAR(150),
    "moneda" VARCHAR(3) NOT NULL DEFAULT 'MXN',
    "hora_check_in" VARCHAR(5),
    "hora_check_out" VARCHAR(5),
    "idioma" VARCHAR(5) NOT NULL DEFAULT 'es',
    "zona_horaria" VARCHAR(60) NOT NULL DEFAULT 'America/Mexico_City',
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "configuracion_hotel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_nombre_key" ON "roles"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "permisos_clave_key" ON "permisos"("clave");

-- CreateIndex
CREATE INDEX "rol_permiso_permiso_id_idx" ON "rol_permiso"("permiso_id");

-- CreateIndex
CREATE INDEX "usuario_permiso_permiso_id_idx" ON "usuario_permiso"("permiso_id");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_nombre_usuario_key" ON "usuarios"("nombre_usuario");

-- CreateIndex
CREATE INDEX "usuarios_rol_id_idx" ON "usuarios"("rol_id");

-- CreateIndex
CREATE UNIQUE INDEX "sesiones_token_hash_key" ON "sesiones"("token_hash");

-- CreateIndex
CREATE INDEX "sesiones_usuario_id_idx" ON "sesiones"("usuario_id");

-- CreateIndex
CREATE INDEX "sesiones_expira_en_idx" ON "sesiones"("expira_en");

-- CreateIndex
CREATE INDEX "huespedes_nombre_completo_idx" ON "huespedes"("nombre_completo");

-- CreateIndex
CREATE INDEX "huespedes_telefono_idx" ON "huespedes"("telefono");

-- CreateIndex
CREATE INDEX "huespedes_numero_documento_idx" ON "huespedes"("numero_documento");

-- CreateIndex
CREATE UNIQUE INDEX "tipos_habitacion_nombre_key" ON "tipos_habitacion"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "habitaciones_numero_key" ON "habitaciones"("numero");

-- CreateIndex
CREATE INDEX "habitaciones_estado_operativo_idx" ON "habitaciones"("estado_operativo");

-- CreateIndex
CREATE INDEX "habitaciones_tipo_habitacion_id_idx" ON "habitaciones"("tipo_habitacion_id");

-- CreateIndex
CREATE UNIQUE INDEX "reservaciones_folio_key" ON "reservaciones"("folio");

-- CreateIndex
CREATE INDEX "reservaciones_fecha_entrada_fecha_salida_idx" ON "reservaciones"("fecha_entrada", "fecha_salida");

-- CreateIndex
CREATE INDEX "reservaciones_estado_idx" ON "reservaciones"("estado");

-- CreateIndex
CREATE INDEX "reservaciones_habitacion_id_fecha_entrada_fecha_salida_idx" ON "reservaciones"("habitacion_id", "fecha_entrada", "fecha_salida");

-- CreateIndex
CREATE INDEX "reservaciones_huesped_id_idx" ON "reservaciones"("huesped_id");

-- CreateIndex
CREATE INDEX "reservaciones_creada_por_id_idx" ON "reservaciones"("creada_por_id");

-- CreateIndex
CREATE INDEX "reservacion_servicios_reservacion_id_idx" ON "reservacion_servicios"("reservacion_id");

-- CreateIndex
CREATE INDEX "reservacion_servicios_servicio_id_idx" ON "reservacion_servicios"("servicio_id");

-- CreateIndex
CREATE INDEX "servicios_activo_idx" ON "servicios"("activo");

-- CreateIndex
CREATE UNIQUE INDEX "estancias_reservacion_id_key" ON "estancias"("reservacion_id");

-- CreateIndex
CREATE INDEX "estancias_usuario_check_in_id_idx" ON "estancias"("usuario_check_in_id");

-- CreateIndex
CREATE INDEX "estancias_usuario_check_out_id_idx" ON "estancias"("usuario_check_out_id");

-- CreateIndex
CREATE INDEX "historial_reservaciones_reservacion_id_fecha_hora_idx" ON "historial_reservaciones"("reservacion_id", "fecha_hora");

-- CreateIndex
CREATE INDEX "historial_reservaciones_usuario_id_idx" ON "historial_reservaciones"("usuario_id");

-- CreateIndex
CREATE INDEX "pagos_reservacion_id_idx" ON "pagos"("reservacion_id");

-- CreateIndex
CREATE INDEX "pagos_fecha_hora_idx" ON "pagos"("fecha_hora");

-- CreateIndex
CREATE INDEX "pagos_usuario_responsable_id_idx" ON "pagos"("usuario_responsable_id");

-- CreateIndex
CREATE INDEX "cargos_extraordinarios_reservacion_id_idx" ON "cargos_extraordinarios"("reservacion_id");

-- CreateIndex
CREATE INDEX "cargos_extraordinarios_fecha_hora_idx" ON "cargos_extraordinarios"("fecha_hora");

-- CreateIndex
CREATE INDEX "tareas_habitacion_id_estado_idx" ON "tareas"("habitacion_id", "estado");

-- CreateIndex
CREATE INDEX "tareas_responsable_id_estado_idx" ON "tareas"("responsable_id", "estado");

-- CreateIndex
CREATE INDEX "tareas_fecha_idx" ON "tareas"("fecha");

-- CreateIndex
CREATE INDEX "notificaciones_usuario_id_leida_idx" ON "notificaciones"("usuario_id", "leida");

-- CreateIndex
CREATE INDEX "notificaciones_fecha_hora_idx" ON "notificaciones"("fecha_hora");

-- CreateIndex
CREATE INDEX "auditoria_fecha_hora_idx" ON "auditoria"("fecha_hora");

-- CreateIndex
CREATE INDEX "auditoria_usuario_id_idx" ON "auditoria"("usuario_id");

-- CreateIndex
CREATE INDEX "auditoria_entidad_entidad_id_idx" ON "auditoria"("entidad", "entidad_id");

-- AddForeignKey
ALTER TABLE "rol_permiso" ADD CONSTRAINT "rol_permiso_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "rol_permiso" ADD CONSTRAINT "rol_permiso_permiso_id_fkey" FOREIGN KEY ("permiso_id") REFERENCES "permisos"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "usuario_permiso" ADD CONSTRAINT "usuario_permiso_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "usuario_permiso" ADD CONSTRAINT "usuario_permiso_permiso_id_fkey" FOREIGN KEY ("permiso_id") REFERENCES "permisos"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "habitaciones" ADD CONSTRAINT "habitaciones_tipo_habitacion_id_fkey" FOREIGN KEY ("tipo_habitacion_id") REFERENCES "tipos_habitacion"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "reservaciones" ADD CONSTRAINT "reservaciones_huesped_id_fkey" FOREIGN KEY ("huesped_id") REFERENCES "huespedes"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "reservaciones" ADD CONSTRAINT "reservaciones_habitacion_id_fkey" FOREIGN KEY ("habitacion_id") REFERENCES "habitaciones"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "reservaciones" ADD CONSTRAINT "reservaciones_creada_por_id_fkey" FOREIGN KEY ("creada_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "reservacion_servicios" ADD CONSTRAINT "reservacion_servicios_reservacion_id_fkey" FOREIGN KEY ("reservacion_id") REFERENCES "reservaciones"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "reservacion_servicios" ADD CONSTRAINT "reservacion_servicios_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "servicios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "estancias" ADD CONSTRAINT "estancias_reservacion_id_fkey" FOREIGN KEY ("reservacion_id") REFERENCES "reservaciones"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "estancias" ADD CONSTRAINT "estancias_usuario_check_in_id_fkey" FOREIGN KEY ("usuario_check_in_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "estancias" ADD CONSTRAINT "estancias_usuario_check_out_id_fkey" FOREIGN KEY ("usuario_check_out_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "historial_reservaciones" ADD CONSTRAINT "historial_reservaciones_reservacion_id_fkey" FOREIGN KEY ("reservacion_id") REFERENCES "reservaciones"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "historial_reservaciones" ADD CONSTRAINT "historial_reservaciones_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_reservacion_id_fkey" FOREIGN KEY ("reservacion_id") REFERENCES "reservaciones"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_usuario_responsable_id_fkey" FOREIGN KEY ("usuario_responsable_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "cargos_extraordinarios" ADD CONSTRAINT "cargos_extraordinarios_reservacion_id_fkey" FOREIGN KEY ("reservacion_id") REFERENCES "reservaciones"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "cargos_extraordinarios" ADD CONSTRAINT "cargos_extraordinarios_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "tareas" ADD CONSTRAINT "tareas_habitacion_id_fkey" FOREIGN KEY ("habitacion_id") REFERENCES "habitaciones"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "tareas" ADD CONSTRAINT "tareas_responsable_id_fkey" FOREIGN KEY ("responsable_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "tareas" ADD CONSTRAINT "tareas_creada_por_id_fkey" FOREIGN KEY ("creada_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "notificaciones" ADD CONSTRAINT "notificaciones_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "auditoria" ADD CONSTRAINT "auditoria_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- ===========================================================================
-- Restricciones de negocio expresables en PostgreSQL
-- Revisadas manualmente antes de aplicar (backend-modelo-datos.md, sección 4).
-- No se añade la restricción EXCLUDE de solapamiento porque en la propuesta
-- figura como "sujeta a aprobación" y requiere la extensión btree_gist.
-- ===========================================================================
ALTER TABLE "tipos_habitacion"
  ADD CONSTRAINT "tipos_habitacion_capacidad_maxima_check" CHECK ("capacidad_maxima" > 0),
  ADD CONSTRAINT "tipos_habitacion_tarifa_noche_check" CHECK ("tarifa_noche" >= 0);

ALTER TABLE "reservaciones"
  ADD CONSTRAINT "reservaciones_fechas_check" CHECK ("fecha_salida" > "fecha_entrada"),
  ADD CONSTRAINT "reservaciones_cantidad_huespedes_check" CHECK ("cantidad_huespedes" > 0),
  ADD CONSTRAINT "reservaciones_importes_check" CHECK ("tarifa_por_noche_acordada" >= 0 AND "total_acordado" >= 0);

ALTER TABLE "reservacion_servicios"
  ADD CONSTRAINT "reservacion_servicios_cantidad_check" CHECK ("cantidad" > 0),
  ADD CONSTRAINT "reservacion_servicios_importes_check" CHECK ("precio_acordado" >= 0 AND "importe" >= 0);

ALTER TABLE "servicios"
  ADD CONSTRAINT "servicios_precio_check" CHECK ("precio" >= 0);

ALTER TABLE "pagos"
  ADD CONSTRAINT "pagos_importe_positivo_check" CHECK ("importe" > 0);

ALTER TABLE "cargos_extraordinarios"
  ADD CONSTRAINT "cargos_extraordinarios_importe_positivo_check" CHECK ("importe" > 0);
