'use client';

import { useEffect, useState } from 'react';
import { notificacionesApi } from '@/lib/api';
import { Icon, IconName } from '@/components/ui/Icon';

interface Notificacion {
  id: string;
  tipo: string;
  titulo: string;
  mensaje: string;
  leida: boolean;
  peticion_id?: string;
  created_at: string;
  peticion?: { id: string; folio: string | null; titulo: string | null; estatus: string };
}

const TIPO_ICONS: Record<string, string> = {
  peticion_asignada: 'apoyos',
  cambio_estatus: 'seguridad',
  comentario: 'chat',
  vencimiento: 'alerta',
  inconveniente: 'ocultar',
  avance: 'ver',
};

const TIPO_COLORS: Record<string, string> = {
  peticion_asignada: 'bg-blue-100 text-blue-700',
  cambio_estatus: 'bg-purple-100 text-purple-700',
  comentario: 'bg-green-100 text-green-700',
  vencimiento: 'bg-red-100 text-red-700',
  inconveniente: 'bg-amber-100 text-amber-700',
  avance: 'bg-cyan-100 text-cyan-700',
};

interface Props {
  onBack: () => void;
}

export default function NotificacionesList({ onBack }: Props) {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotificaciones();
  }, []);

  const loadNotificaciones = async () => {
    try {
      setLoading(true);
      const res = await notificacionesApi.getAll({ limit: 30 });
      setNotificaciones(res.data || []);
    } catch {}
    setLoading(false);
  };

  const handleMarcarLeida = async (id: string) => {
    try {
      await notificacionesApi.marcarLeida(id);
      setNotificaciones((prev) => prev.map((n) => (n.id === id ? { ...n, leida: true } : n)));
    } catch {}
  };

  const handleLeerTodas = async () => {
    try {
      await notificacionesApi.leerTodas();
      setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })));
    } catch {}
  };

  const timeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return 'ahora';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
    return `${Math.floor(seconds / 86400)}d`;
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700">
          <Icon name="dashboard" size={16} />
          Volver
        </button>
        {notificaciones.some((n) => !n.leida) && (
          <button onClick={handleLeerTodas} className="text-xs font-medium text-primary-600 hover:text-primary-700">
            Marcar todas leídas
          </button>
        )}
      </div>

      {notificaciones.length === 0 ? (
        <div className="py-12 text-center">
          <Icon name="campana" size={48} className="mx-auto mb-3 text-secondary-300" />
          <p className="text-sm text-secondary-500">No hay notificaciones</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notificaciones.map((n) => (
            <button
              key={n.id}
              onClick={() => !n.leida && handleMarcarLeida(n.id)}
              className={`flex w-full gap-3 rounded-lg border p-3 text-left transition-colors ${
                !n.leida ? 'border-primary-200 bg-primary-50/30' : 'border-secondary-100 bg-white'
              }`}
            >
              <div
                className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs ${
                  TIPO_COLORS[n.tipo] || 'bg-secondary-100 text-secondary-700'
                }`}
              >
                <Icon name={(TIPO_ICONS[n.tipo] || 'campana') as IconName} size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm ${!n.leida ? 'font-semibold text-secondary-900' : 'text-secondary-700'}`}>
                  {n.titulo}
                </p>
                <p className="mt-0.5 truncate text-xs text-secondary-500">{n.mensaje}</p>
                <p className="mt-1 text-[10px] text-secondary-400">{timeAgo(n.created_at)}</p>
              </div>
              {!n.leida && <div className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-primary-500" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}