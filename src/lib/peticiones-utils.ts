import { EstatusPeticion } from '@/types/peticiones';

type SemaforoNivel = 'verde' | 'amarillo' | 'rojo';

interface SemaforoResult {
  nivel: SemaforoNivel;
  label: string;
  color: string;
  bgColor: string;
  dotColor: string;
}

const ESTATUS_CERRADOS: EstatusPeticion[] = ['resuelta', 'cancelada', 'rechazada'];

export function calcularSemaforo(
  fechaCompromiso: string | Date | null | undefined,
  estatus: EstatusPeticion,
  createdAt?: string | Date | null,
): SemaforoResult {
  // Peticiones cerradas siempre verde
  if (ESTATUS_CERRADOS.includes(estatus)) {
    return {
      nivel: 'verde',
      label: 'Cerrada',
      color: 'text-green-700',
      bgColor: 'bg-green-100',
      dotColor: 'bg-green-500',
    };
  }

  // Sin fecha compromiso: rojo si está activa
  if (!fechaCompromiso) {
    return {
      nivel: 'rojo',
      label: 'Sin fecha',
      color: 'text-red-700',
      bgColor: 'bg-red-100',
      dotColor: 'bg-red-500',
    };
  }

  const ahora = new Date();
  const compromiso = new Date(fechaCompromiso);

  // Vencida
  if (compromiso <= ahora) {
    return {
      nivel: 'rojo',
      label: 'Vencida',
      color: 'text-red-700',
      bgColor: 'bg-red-100',
      dotColor: 'bg-red-500',
    };
  }

  // Calcular porcentaje de tiempo restante
  const inicio = createdAt ? new Date(createdAt) : ahora;
  const totalMs = compromiso.getTime() - inicio.getTime();
  const restanteMs = compromiso.getTime() - ahora.getTime();

  // Si el tiempo total es 0 o negativo, ya está vencida
  if (totalMs <= 0) {
    return {
      nivel: 'rojo',
      label: 'Vencida',
      color: 'text-red-700',
      bgColor: 'bg-red-100',
      dotColor: 'bg-red-500',
    };
  }

  const porcentajeRestante = restanteMs / totalMs;

  if (porcentajeRestante <= 0.25) {
    // Menos de 25% del tiempo: rojo
    return {
      nivel: 'rojo',
      label: 'Urgente',
      color: 'text-red-700',
      bgColor: 'bg-red-100',
      dotColor: 'bg-red-500',
    };
  } else if (porcentajeRestante <= 0.5) {
    // Entre 25% y 50%: amarillo
    return {
      nivel: 'amarillo',
      label: 'Atención',
      color: 'text-amber-700',
      bgColor: 'bg-amber-100',
      dotColor: 'bg-amber-500',
    };
  } else {
    // Más de 50%: verde
    return {
      nivel: 'verde',
      label: 'A tiempo',
      color: 'text-green-700',
      bgColor: 'bg-green-100',
      dotColor: 'bg-green-500',
    };
  }
}

export function contarSemaforos(
  peticiones: { fecha_compromiso?: string | null; estatus: EstatusPeticion; created_at: string }[],
): { verde: number; amarillo: number; rojo: number } {
  const conteo = { verde: 0, amarillo: 0, rojo: 0 };
  for (const p of peticiones) {
    const s = calcularSemaforo(p.fecha_compromiso, p.estatus, p.created_at);
    conteo[s.nivel]++;
  }
  return conteo;
}