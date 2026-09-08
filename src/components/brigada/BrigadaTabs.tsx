'use client';

import { useEffect, useState } from 'react';
import { Icon, IconName } from '@/components/ui/Icon';
import VotanteForm from './VotanteForm';
import LiderForm from './LiderForm';
import ApoyoForm from './ApoyoForm';
import PeticionForm from './PeticionForm';
import NotificacionesList from './NotificacionesList';
import { notificacionesApi } from '@/lib/api';

type TabKey = 'votante' | 'lider' | 'apoyo' | 'peticion' | 'notificaciones';

const TABS: { key: TabKey; label: string; icon: string; color: string }[] = [
  { key: 'votante', label: 'Votante', icon: 'votantes', color: '#3B82F6' },
  { key: 'lider', label: 'Líder', icon: 'lideres', color: '#D73216' },
  { key: 'apoyo', label: 'Apoyo', icon: 'apoyos', color: '#F59E0B' },
  { key: 'peticion', label: 'Petición', icon: 'crm', color: '#06B6D4' },
  { key: 'notificaciones', label: 'Alertas', icon: 'campana', color: '#E11D48' },
];

interface Props {
  onExito: () => void;
}

export default function BrigadaTabs({ onExito }: Props) {
  const [active, setActive] = useState<TabKey>('votante');
  const [noLeidas, setNoLeidas] = useState(0);

  useEffect(() => {
    loadNoLeidas();
    const interval = setInterval(loadNoLeidas, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadNoLeidas = async () => {
    try {
      const res = await notificacionesApi.getNoLeidas();
      setNoLeidas(res.data?.count ?? res.data ?? 0);
    } catch {}
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="mx-auto max-w-md">
          {active === 'votante' && <VotanteForm onExito={onExito} />}
          {active === 'lider' && <LiderForm onExito={onExito} />}
          {active === 'apoyo' && <ApoyoForm onExito={onExito} />}
          {active === 'peticion' && <PeticionForm onExito={onExito} />}
          {active === 'notificaciones' && (
            <NotificacionesList onBack={() => setActive('votante')} />
          )}
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-secondary-200 bg-white px-2 pb-2">
        <div className="mx-auto flex max-w-md items-center justify-around py-2">
          {TABS.map((tab) => {
            const isActive = active === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActive(tab.key)}
                className={`relative flex flex-col items-center gap-1 rounded-lg px-2 py-2 transition sm:px-3 ${
                  isActive ? 'bg-secondary-100' : 'hover:bg-secondary-50'
                }`}
              >
                <div className="relative">
                  <Icon
                    name={tab.icon as IconName}
                    size={22}
                    style={{ color: isActive ? tab.color : '#9CA3AF' }}
                  />
                  {tab.key === 'notificaciones' && noLeidas > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-0.5 text-[9px] font-bold text-white">
                      {noLeidas > 9 ? '9+' : noLeidas}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10px] font-medium sm:text-[11px] ${
                    isActive ? 'text-secondary-900' : 'text-secondary-500'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}