'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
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

const DEFAULT_ICON = 'campana';

const TIPO_COLORS: Record<string, string> = {
  peticion_asignada: 'bg-blue-100 text-blue-700',
  cambio_estatus: 'bg-purple-100 text-purple-700',
  comentario: 'bg-green-100 text-green-700',
  vencimiento: 'bg-red-100 text-red-700',
  inconveniente: 'bg-amber-100 text-amber-700',
  avance: 'bg-cyan-100 text-cyan-700',
};

export default function NotificacionBell() {
  const router = useRouter();
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadNoLeidas();
    const interval = setInterval(loadNoLeidas, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const loadNoLeidas = async () => {
    try {
      const res = await notificacionesApi.getNoLeidas();
      setNoLeidas(res.data?.count ?? res.data ?? 0);
    } catch {}
  };

  const loadNotificaciones = async () => {
    setLoading(true);
    try {
      const res = await notificacionesApi.getAll({ limit: 15 });
      setNotificaciones(res.data || []);
    } catch {}
    setLoading(false);
  };

  const toggle = () => {
    if (!open) loadNotificaciones();
    setOpen(!open);
  };

  const handleNotificacionClick = async (n: Notificacion) => {
    if (!n.leida) {
      try {
        await notificacionesApi.marcarLeida(n.id);
        setNoLeidas((prev) => Math.max(0, prev - 1));
        setNotificaciones((prev) => prev.map((x) => (x.id === n.id ? { ...x, leida: true } : x)));
      } catch {}
    }
    if (n.peticion_id) {
      router.push(`/dashboard/peticiones?highlight=${n.peticion_id}`);
      setOpen(false);
    }
  };

  const handleLeerTodas = async () => {
    try {
      await notificacionesApi.leerTodas();
      setNoLeidas(0);
      setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })));
    } catch {}
  };

  const timeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return 'hace un momento';
    if (seconds < 3600) return `hace ${Math.floor(seconds / 60)}m`;
    if (seconds < 86400) return `hace ${Math.floor(seconds / 3600)}h`;
    return `hace ${Math.floor(seconds / 86400)}d`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={toggle}
        className="relative rounded-lg p-2 text-secondary-600 hover:bg-secondary-100 hover:text-secondary-800 transition-colors"
        title="Notificaciones"
      >
        <Icon name="campana" size={22} />
        {noLeidas > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {noLeidas > 99 ? '99+' : noLeidas}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 sm:w-96 rounded-xl border border-secondary-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-secondary-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-secondary-800">Notificaciones</h3>
            {noLeidas > 0 && (
              <button
                onClick={handleLeerTodas}
                className="text-xs font-medium text-primary-600 hover:text-primary-700"
              >
                Marcar todas como leídas
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary-600" />
              </div>
            ) : notificaciones.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-secondary-500">
                No hay notificaciones
              </div>
            ) : (
              notificaciones.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleNotificacionClick(n)}
                  className={`flex w-full gap-3 border-b border-secondary-50 px-4 py-3 text-left transition-colors hover:bg-secondary-50 ${
                    !n.leida ? 'bg-primary-50/30' : ''
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs ${
                      TIPO_COLORS[n.tipo] || 'bg-secondary-100 text-secondary-700'
                    }`}
                  >
                    <Icon name={(TIPO_ICONS[n.tipo] || DEFAULT_ICON) as IconName} size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm ${!n.leida ? 'font-semibold text-secondary-900' : 'text-secondary-700'}`}>
                      {n.titulo}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-secondary-500">{n.mensaje}</p>
                    <p className="mt-1 text-[10px] text-secondary-400">{timeAgo(n.created_at)}</p>
                  </div>
                  {!n.leida && (
                    <div className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-primary-500" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}