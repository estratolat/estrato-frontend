'use client';

import { useState, useEffect, useCallback } from 'react';
import { authApi } from '@/lib/api';
import { permisosPorRol } from '@/lib/permisos';

export type UserRole =
  | 'owner'
  | 'candidato'
  | 'coord_general'
  | 'coord_zona'
  | 'brigadista'
  | 'cm'
  | 'encargado_peticiones'
  | 'superadmin';

export interface AuthUser {
  id: string;
  email: string;
  nombre?: string;
  rol: UserRole;
  tenant_id: string;
  tenant_slug?: string;
  tenant?: {
    id: string;
    slug: string;
    nombre_candidato: string;
    cargo_busca?: string | null;
    foto_url?: string | null;
    pais?: string | null;
  };
  zona_id?: string;
  permisos?: string[];
}

function readStorage<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw || raw === 'undefined' || raw === 'null') return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const normalizeUser = useCallback((raw: AuthUser | null): AuthUser | null => {
    if (!raw) return null;
    // Asegurar que permisos sea un array; si no, fallback por rol
    let permisos = Array.isArray(raw.permisos) ? raw.permisos : readStorage<string[]>('permisos');
    if (!permisos || permisos.length === 0) {
      permisos = permisosPorRol(raw.rol);
    }
    return { ...raw, permisos };
  }, []);

  const refresh = useCallback(async () => {
    if (typeof window === 'undefined') {
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    let parsed = readStorage<AuthUser>('user');
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';

    // Si NO hay token en localStorage pero SÍ hay cookie 'token', es una sesión huérfana.
    // Limpiar la cookie para romper el loop infinito middleware → dashboard → /login → middleware
    if (!token && document.cookie.includes('token=')) {
      document.cookie = `token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${secure}`;
      document.cookie = `permisos=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${secure}`;
      parsed = null;
    }

    // Si hay token, siempre refrescar permisos desde /auth/me para mantenerlos actualizados
    if (token) {
      try {
        const { data } = await authApi.getMe();
        if (data && data.id) {
          const refreshed: AuthUser = {
            id: data.id,
            email: data.email,
            nombre: data.nombre || undefined,
            rol: data.rol as UserRole,
            tenant_id: data.tenant_id,
            tenant_slug: data.tenant?.slug || readStorage<string>('tenantSlug') || undefined,
            tenant: data.tenant
              ? {
                  id: data.tenant.id,
                  slug: data.tenant.slug,
                  nombre_candidato: data.tenant.nombre_candidato,
                  cargo_busca: data.tenant.cargo_busca,
                  foto_url: data.tenant.foto_url,
                  pais: data.tenant.pais || 'mx',
                }
              : undefined,
            zona_id: data.zona_id || undefined,
            permisos: Array.isArray(data.permisos) ? data.permisos : undefined,
          };
          localStorage.setItem('user', JSON.stringify(refreshed));
          parsed = refreshed;
        }
      } catch (e: any) {
        // Si /auth/me falla por token inválido/expirado, limpiar sesión COMPLETA
        // incluyendo cookie Secure para romper loop con middleware
        localStorage.removeItem('token');
        localStorage.removeItem('tenantId');
        localStorage.removeItem('tenantSlug');
        localStorage.removeItem('user');
        localStorage.removeItem('permisos');
        document.cookie = `token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${secure}`;
        document.cookie = `permisos=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${secure}`;
        parsed = null;
      }
    }

    setUser(normalizeUser(parsed));
    setLoading(false);
  }, [normalizeUser]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveUser = useCallback((u: AuthUser) => {
    if (typeof window !== 'undefined') {
      const normalized = Array.isArray(u.permisos) ? u.permisos : permisosPorRol(u.rol);
      const toSave = { ...u, permisos: normalized };
      localStorage.setItem('user', JSON.stringify(toSave));
      localStorage.setItem('permisos', JSON.stringify(normalized));
      setUser(toSave);
    }
  }, []);

  const logout = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('tenantId');
      localStorage.removeItem('tenantSlug');
      localStorage.removeItem('user');
      localStorage.removeItem('permisos');
      const secure = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${secure}`;
      document.cookie = `permisos=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${secure}`;
      window.location.href = '/login';
    }
  }, []);

  return { user, loading, refresh, saveUser, logout };
}
