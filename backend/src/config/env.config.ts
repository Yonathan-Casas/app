/**
 * Configuración y validación de variables de entorno.
 *
 * Reglas:
 * - Ninguna credencial se escribe en el código: solo valores por defecto
 *   seguros para el entorno local de desarrollo.
 * - La aplicación NO debe fallar por variables ausentes: cada una tiene un
 *   valor predeterminado documentado en `.env.example`.
 * - Si un valor es inválido se registra una advertencia y se usa el
 *   predeterminado correspondiente (nunca se arranca con configuraciones
 *   ambiguas ni se exponen secretos en los logs).
 *
 * `DATABASE_URL` se valida solo en formato, no en conectividad: la conexión
 * real corresponde a la capa de infraestructura (Prisma) y a los agentes de
 * base de datos y despliegue.
 */

import { z } from 'zod';

/** Entorno de ejecución permitido. */
export const ENTORNOS = ['development', 'test', 'production'] as const;
export type EntornoEjecucion = (typeof ENTORNOS)[number];

/** Prefijo global de la API (contrato aprobado). */
export const PREFIJO_API_PREDETERMINADO = 'api';

/** Configuración de entorno ya validada. */
export type EnvConfig = {
  readonly NODE_ENV: EntornoEjecucion;
  readonly PORT: number;
  readonly API_PREFIX: string;
  readonly DATABASE_URL: string;
  readonly SESSION_COOKIE_NAME: string;
  readonly CSRF_COOKIE_NAME: string;
  readonly CSRF_HEADER_NAME: string;
  readonly SESSION_INACTIVIDAD_MINUTOS: number;
  readonly CORS_ORIGINS: string[];
  readonly TZ: string;
  readonly LOG_LEVEL: string;
};

/** URL local documentada de PostgreSQL propio de Hotel Aurea (puerto 5433). */
export const DATABASE_URL_PREDETERMINADA =
  'postgresql://hotel_aurea:CAMBIAR_CONTRASENA@localhost:5433/hotel_aurea_db?schema=public';

/** Valores por defecto seguros (entorno local de desarrollo). */
export const ENV_POR_DEFECTO: EnvConfig = Object.freeze({
  NODE_ENV: 'development',
  PORT: 3000,
  API_PREFIX: PREFIJO_API_PREDETERMINADO,
  DATABASE_URL: DATABASE_URL_PREDETERMINADA,
  SESSION_COOKIE_NAME: 'ha_session',
  CSRF_COOKIE_NAME: 'ha_csrf',
  CSRF_HEADER_NAME: 'X-CSRF-Token',
  SESSION_INACTIVIDAD_MINUTOS: 30,
  CORS_ORIGINS: ['http://localhost:5173'],
  TZ: 'America/Mexico_City',
  LOG_LEVEL: 'log',
});

const esquemaEntorno = z.object({
  NODE_ENV: z.enum(ENTORNOS).default(ENV_POR_DEFECTO.NODE_ENV),
  PORT: z.coerce.number().int().min(1).max(65535).default(ENV_POR_DEFECTO.PORT),
  API_PREFIX: z
    .string()
    .regex(/^[a-zA-Z0-9-]+$/, 'El prefijo de la API solo admite letras, números y guiones.')
    .default(ENV_POR_DEFECTO.API_PREFIX),
  DATABASE_URL: z
    .string()
    .regex(/^postgres(ql)?:\/\//, 'DATABASE_URL debe ser una URL de PostgreSQL.')
    .default(ENV_POR_DEFECTO.DATABASE_URL),
  SESSION_COOKIE_NAME: z.string().min(1).default(ENV_POR_DEFECTO.SESSION_COOKIE_NAME),
  CSRF_COOKIE_NAME: z.string().min(1).default(ENV_POR_DEFECTO.CSRF_COOKIE_NAME),
  CSRF_HEADER_NAME: z.string().min(1).default(ENV_POR_DEFECTO.CSRF_HEADER_NAME),
  SESSION_INACTIVIDAD_MINUTOS: z.coerce
    .number()
    .int()
    .positive()
    .default(ENV_POR_DEFECTO.SESSION_INACTIVIDAD_MINUTOS),
  CORS_ORIGINS: z.string().default(ENV_POR_DEFECTO.CORS_ORIGINS.join(',')),
  TZ: z.string().min(1).default(ENV_POR_DEFECTO.TZ),
  LOG_LEVEL: z
    .enum(['log', 'error', 'warn', 'debug', 'verbose'])
    .default('log'),
});

/** Convierte la lista de orígenes separada por comas en arreglo limpio. */
export function origenesCors(valor: string | undefined): string[] {
  if (!valor) return [...ENV_POR_DEFECTO.CORS_ORIGINS];
  const origenes = valor
    .split(',')
    .map((origen) => origen.trim())
    .filter((origen) => origen.length > 0);
  return origenes.length > 0 ? origenes : [...ENV_POR_DEFECTO.CORS_ORIGINS];
}

/**
 * Valida y normaliza las variables de entorno.
 *
 * Nunca lanza: si un valor falta o es inválido, aplica el predeterminado
 * seguro para esa variable y deja constancia mediante `advertencias`.
 */
export function validarEntorno(entorno: Record<string, unknown> = process.env): EnvConfig {
  const resultado = esquemaEntorno.safeParse(entorno);

  if (!resultado.success) {
    const advertencias = resultado.error.issues.map(
      (problema) => `${problema.path.join('.') || 'entorno'}: ${problema.message}`,
    );
    advertencias.forEach((advertencia) => {
      console.warn(`[config] Variable de entorno inválida, se usa el valor por defecto → ${advertencia}`);
    });

    // Se reconstruye variable por variable para conservar lo que sí es válido.
    const configuracion: EnvConfig = {
      ...ENV_POR_DEFECTO,
      CORS_ORIGINS: [...ENV_POR_DEFECTO.CORS_ORIGINS],
    };
    const parcial = esquemaEntorno.partial().safeParse(entorno);
    if (parcial.success) {
      return fusionar(configuracion, parcial.data);
    }
    return configuracion;
  }

  const datos = resultado.data;
  return {
    ...datos,
    CORS_ORIGINS: origenesCors(datos.CORS_ORIGINS),
  };
}

/** Fusiona los valores válidos sobre los predeterminados. */
function fusionar(
  base: EnvConfig,
  parcial: Partial<Record<keyof EnvConfig, unknown>>,
): EnvConfig {
  const tomar = <K extends keyof EnvConfig>(clave: K): EnvConfig[K] => {
    const valor = parcial[clave];
    return (valor === undefined ? base[clave] : (valor as EnvConfig[K]));
  };
  const origenes = parcial.CORS_ORIGINS;
  return {
    NODE_ENV: tomar('NODE_ENV'),
    PORT: tomar('PORT'),
    API_PREFIX: tomar('API_PREFIX'),
    DATABASE_URL: tomar('DATABASE_URL'),
    SESSION_COOKIE_NAME: tomar('SESSION_COOKIE_NAME'),
    CSRF_COOKIE_NAME: tomar('CSRF_COOKIE_NAME'),
    CSRF_HEADER_NAME: tomar('CSRF_HEADER_NAME'),
    SESSION_INACTIVIDAD_MINUTOS: tomar('SESSION_INACTIVIDAD_MINUTOS'),
    CORS_ORIGINS:
      typeof origenes === 'string' ? origenesCors(origenes) : [...base.CORS_ORIGINS],
    TZ: tomar('TZ'),
    LOG_LEVEL: tomar('LOG_LEVEL'),
  };
}

/**
 * Configuración para `ConfigModule.forRoot({ validate })`.
 * Devuelve un objeto plano que `@nestjs/config` publica en `process.env`.
 */
export function validarEntornoParaNest(configuracion: Record<string, unknown>): Record<string, unknown> {
  const validada = validarEntorno(configuracion);
  return { ...validada, CORS_ORIGINS: validada.CORS_ORIGINS.join(',') };
}
