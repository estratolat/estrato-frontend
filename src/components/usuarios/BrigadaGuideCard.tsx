interface Seccion {
  icono: string;
  nombre: string;
  color: string;
  descripcion: string;
}

const SECCIONES: Seccion[] = [
  {
    icono: '🗳️',
    nombre: 'Votante',
    color: '#3B82F6',
    descripcion: 'Registra personas y su nivel de apoyo (1-5).',
  },
  {
    icono: '👥',
    nombre: 'Líder',
    color: '#D73216',
    descripcion: 'Registra líderes de opinión con su alcance estimado.',
  },
  {
    icono: '🤝',
    nombre: 'Apoyo',
    color: '#F59E0B',
    descripcion: 'Registra entregas: despensas, medicamentos, láminas.',
  },
  {
    icono: '📋',
    nombre: 'Petición',
    color: '#06B6D4',
    descripcion: 'Reporta problemas del territorio: baches, agua, seguridad.',
  },
];

interface Props {
  compact?: boolean;
  className?: string;
}

export default function BrigadaGuideCard({ compact = false, className = '' }: Props) {
  return (
    <div className={`space-y-3 ${className}`}>
      {SECCIONES.map((sec) => (
        <div
          key={sec.nombre}
          className="flex items-start gap-3 rounded-xl border border-secondary-100 bg-white p-3"
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg"
            style={{ backgroundColor: `${sec.color}15`, color: sec.color }}
          >
            {sec.icono}
          </span>
          <div className="min-w-0">
            <p className="font-bold text-secondary-800" style={{ color: sec.color }}>
              {sec.nombre}
            </p>
            <p className={`text-secondary-600 ${compact ? 'text-xs' : 'text-sm'}`}>
              {sec.descripcion}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}