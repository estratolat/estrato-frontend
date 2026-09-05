'use client';

import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from 'recharts';
import {
  Radar,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Minus,
  Bell,
  Sparkles,
  Settings,
  Newspaper,
  MessageSquare,
  Youtube,
  Globe,
  Plus,
  Trash2,
  ExternalLink,
  Bot,
  CheckCircle2,
} from 'lucide-react';
import { socialListeningApi } from '@/lib/api';

// ==========================================
// Tipos
// ==========================================
interface DashboardData {
  barrido_en_curso: boolean;
  ultimo_barrido: { fecha: string; resultado: { ok: boolean; encontradas?: number; nuevas?: number; analizadas?: number; gdelt_completo?: boolean; error?: string } } | null;
  kpis: { total: number; positivas: number; negativas: number; neutras: number; alertas_no_leidas: number };
  por_plataforma: { plataforma: string; total: number }[];
  share_of_voice: { actor_id: string | null; nombre: string; tipo: string; total: number }[];
  serie_diaria: { fecha: string; total: number; positivas: number; negativas: number; neutras: number }[];
  top_temas: { tema: string; total: number }[];
  ultimas: Mencion[];
  resumen_ultimo: { id: string; fecha: string; resumen: string } | null;
}

interface Mencion {
  id: string;
  plataforma: string;
  url: string;
  titulo: string;
  contenido: string | null;
  autor: string | null;
  metricas: any;
  sentimiento: string | null;
  sentimiento_score: number | null;
  temas: any;
  fecha_publicacion: string;
  actor?: { nombre: string; tipo: string } | null;
}

interface Actor {
  id: string;
  nombre: string;
  tipo: string;
  activo: boolean;
  _count?: { menciones: number };
}

interface Keyword {
  id: string;
  termino: string;
  tipo: string;
  activo: boolean;
}

interface Alerta {
  id: string;
  tipo: string;
  severidad: string;
  titulo: string;
  detalle: string;
  leida: boolean;
  resuelta: boolean;
  created_at: string;
}

const COLORES_SENTIMIENTO = {
  positivas: '#16a34a',
  negativas: '#dc2626',
  neutras: '#94a3b8',
};

const ICONO_PLATAFORMA: Record<string, any> = {
  gdelt: Globe,
  google_news: Newspaper,
  medio: Newspaper,
  reddit: MessageSquare,
  youtube: Youtube,
};

const NOMBRE_PLATAFORMA: Record<string, string> = {
  gdelt: 'Noticias (GDELT)',
  google_news: 'Google News',
  medio: 'Medios (RSS)',
  reddit: 'Reddit',
  youtube: 'YouTube',
};

const COLOR_ALERTA: Record<string, string> = {
  critica: 'bg-red-100 text-red-800 border-red-300',
  alta: 'bg-orange-100 text-orange-800 border-orange-300',
  media: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  baja: 'bg-gray-100 text-gray-700 border-gray-300',
};

const TIPO_ACTOR_LABEL: Record<string, string> = {
  propio: 'Nuestro',
  rival: 'Rival',
  institucion: 'Institución',
  medio: 'Medio',
};

// ==========================================
// Renderizador markdown ligero para el resumen IA
// ==========================================
function ResumenMarkdown({ texto }: { texto: string }) {
  const lineas = texto.split('\n');
  return (
    <div className="space-y-2 text-sm leading-relaxed text-secondary-800">
      {lineas.map((linea, i) => {
        const key = `l-${i}`;
        if (linea.startsWith('### ')) return <h4 key={key} className="font-bold text-secondary-900">{linea.slice(4)}</h4>;
        if (linea.startsWith('## ')) return <h3 key={key} className="text-base font-bold text-secondary-900">{linea.slice(3)}</h3>;
        if (linea.startsWith('# ')) return <h3 key={key} className="text-lg font-bold text-secondary-900">{linea.slice(2)}</h3>;
        if (linea.startsWith('- ') || linea.startsWith('* ')) {
          return (
            <p key={key} className="ml-4 flex gap-2">
              <span className="text-primary-600">•</span>
              <span>{negrita(linea.slice(2))}</span>
            </p>
          );
        }
        if (/^\d+\.\s/.test(linea)) {
          return <p key={key} className="ml-4">{negrita(linea)}</p>;
        }
        if (linea.trim() === '') return <div key={key} className="h-1" />;
        return <p key={key}>{negrita(linea)}</p>;
      })}
    </div>
  );
}

function negrita(texto: string): React.ReactNode {
  const partes = texto.split(/\*\*(.+?)\*\*/g);
  if (partes.length === 1) return texto;
  return partes.map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : p));
}

// ==========================================
// Página
// ==========================================
export default function SocialListeningPage() {
  const [tab, setTab] = useState<'radar' | 'menciones' | 'alertas' | 'resumen' | 'config'>('radar');
  const [dias, setDias] = useState(7);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [barridoEnCurso, setBarridoEnCurso] = useState(false);
  const [mensajeBarrido, setMensajeBarrido] = useState<string | null>(null);
  const [pollTimer, setPollTimer] = useState<ReturnType<typeof setInterval> | null>(null);

  // Limpia el intervalo de polling al desmontar
  useEffect(() => {
    return () => {
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [pollTimer]);

  const [menciones, setMenciones] = useState<Mencion[]>([]);
  const [totalMenciones, setTotalMenciones] = useState(0);
  const [filtroPlataforma, setFiltroPlataforma] = useState('');
  const [filtroSentimiento, setFiltroSentimiento] = useState('');

  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [actores, setActores] = useState<Actor[]>([]);
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [nuevoActor, setNuevoActor] = useState({ nombre: '', tipo: 'propio' });
  const [nuevaKeyword, setNuevaKeyword] = useState({ termino: '', tipo: 'keyword' });
  const [generandoResumen, setGenerandoResumen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cargarDashboard();
  }, [dias]);

  useEffect(() => {
    if (tab === 'menciones') cargarMenciones();
    if (tab === 'alertas') cargarAlertas();
    if (tab === 'config') cargarConfig();
    if (tab === 'resumen') cargarDashboard();
  }, [tab, filtroPlataforma, filtroSentimiento]);

  const cargarDashboard = async () => {
    try {
      setLoading(true);
      const { data } = await socialListeningApi.getDashboard(dias);
      setDashboard(data);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Error cargando el radar');
    } finally {
      setLoading(false);
    }
  };

  const ejecutarBarrido = async () => {
    setBarridoEnCurso(true);
    setMensajeBarrido('Barrido iniciado. Busca en Google News, noticias internacionales, Reddit y YouTube — tarda 2-3 minutos. El radar se actualiza solo al terminar.');
    try {
      await socialListeningApi.ejecutarBarrido();
      // El barrido corre en segundo plano: vigilar hasta que termine
      const timer = setInterval(async () => {
        try {
          const { data } = await socialListeningApi.getDashboard(dias);
          setDashboard(data);
          if (!data.barrido_en_curso) {
            clearInterval(timer);
            setPollTimer(null);
            setBarridoEnCurso(false);
            const r = data.ultimo_barrido?.resultado;
            if (r && r.ok === false) {
              setMensajeBarrido(`El barrido falló: ${r.error || 'error desconocido'}`);
            } else if (r) {
              const notaGdelt =
                r.gdelt_completo === false
                  ? ' Ojo: GDELT (noticias) respondió lento y no se completó — se reintenta en el próximo barrido.'
                  : '';
              setMensajeBarrido(
                `Barrido listo: ${r.encontradas} menciones encontradas, ${r.nuevas} nuevas, ${r.analizadas} analizadas con IA.${notaGdelt}`,
              );
            } else {
              setMensajeBarrido('Barrido terminado.');
            }
            setTimeout(() => setMensajeBarrido(null), 10000);
          }
        } catch {
          // sigue intentando
        }
      }, 8000);
      setPollTimer(timer);
    } catch (e: any) {
      setBarridoEnCurso(false);
      setMensajeBarrido(e.response?.data?.message || 'Error ejecutando el barrido');
      setTimeout(() => setMensajeBarrido(null), 8000);
    }
  };

  const cargarMenciones = async () => {
    try {
      const { data } = await socialListeningApi.getMenciones({
        plataforma: filtroPlataforma || undefined,
        sentimiento: filtroSentimiento || undefined,
        limit: 50,
      });
      setMenciones(data.items);
      setTotalMenciones(data.total);
    } catch {
      // ignore
    }
  };

  const cargarAlertas = async () => {
    try {
      const { data } = await socialListeningApi.getAlertas();
      setAlertas(data);
    } catch {
      // ignore
    }
  };

  const marcarAlerta = async (id: string, datos: { leida?: boolean; resuelta?: boolean }) => {
    await socialListeningApi.marcarAlerta(id, datos);
    cargarAlertas();
  };

  const cargarConfig = async () => {
    try {
      const [a, k] = await Promise.all([socialListeningApi.getActores(), socialListeningApi.getKeywords()]);
      setActores(a.data);
      setKeywords(k.data);
    } catch {
      // ignore
    }
  };

  const crearActor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoActor.nombre.trim()) return;
    try {
      await socialListeningApi.createActor(nuevoActor);
      setNuevoActor({ nombre: '', tipo: 'propio' });
      cargarConfig();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error creando actor');
    }
  };

  const crearKeyword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaKeyword.termino.trim()) return;
    try {
      await socialListeningApi.createKeyword(nuevaKeyword);
      setNuevaKeyword({ termino: '', tipo: 'keyword' });
      cargarConfig();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error creando keyword');
    }
  };

  const generarResumen = async () => {
    setGenerandoResumen(true);
    try {
      await socialListeningApi.generarResumen();
      await cargarDashboard();
      setMensajeBarrido('Resumen generado con IA.');
    } catch (e: any) {
      setMensajeBarrido(e.response?.data?.message || 'Error generando el resumen');
    } finally {
      setGenerandoResumen(false);
      setTimeout(() => setMensajeBarrido(null), 8000);
    }
  };

  const StatCard = ({ label, value, color, icon: Icon }: any) => (
    <div className="card flex items-center gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: `${color}18`, color }}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-2xl font-bold text-secondary-900">{value.toLocaleString()}</p>
        <p className="text-sm text-secondary-600">{label}</p>
      </div>
    </div>
  );

  const chipSentimiento = (s: string | null) => {
    if (s === 'positivo') return <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">Positivo</span>;
    if (s === 'negativo') return <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Negativo</span>;
    return <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600">{s ? 'Neutro' : 'Sin analizar'}</span>;
  };

  const chipPlataforma = (p: string) => {
    const Icon = ICONO_PLATAFORMA[p] || Globe;
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-secondary-100 px-2 py-0.5 text-xs font-medium text-secondary-700">
        <Icon size={12} /> {NOMBRE_PLATAFORMA[p] || p}
      </span>
    );
  };

  if (loading && !dashboard) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-primary-600" />
      </div>
    );
  }

  const kpis = dashboard?.kpis;
  const sinConfigurar = dashboard && kpis?.total === 0 && actores.length === 0 && !dashboard.resumen_ultimo;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-secondary-900">
            <Radar className="text-primary-600" /> Radar Electoral
          </h2>
          <p className="text-secondary-600">
            Monitoreo de Google News, noticias internacionales, Reddit y YouTube con análisis de IA cada 4 horas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={dias}
            onChange={(e) => setDias(parseInt(e.target.value, 10))}
            className="input"
          >
            <option value={7}>7 días</option>
            <option value={14}>14 días</option>
            <option value={30}>30 días</option>
          </select>
          <button onClick={ejecutarBarrido} disabled={barridoEnCurso} className="btn-primary flex items-center gap-2">
            <RefreshCw size={16} className={barridoEnCurso ? 'animate-spin' : ''} />
            {barridoEnCurso ? 'Barriendo...' : 'Barrido ahora'}
          </button>
        </div>
      </div>

      {dashboard?.barrido_en_curso && (
        <div className="flex items-center gap-3 rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-800">
          <RefreshCw size={16} className="animate-spin" />
          Barrido en curso — buscando menciones en Google News, noticias internacionales, Reddit y YouTube. El radar se actualizará al terminar.
        </div>
      )}
      {mensajeBarrido && (
        <div className="rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-800">{mensajeBarrido}</div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl bg-secondary-100 p-1">
        {[
          { id: 'radar', label: 'Radar', icon: Radar },
          { id: 'menciones', label: 'Menciones', icon: MessageSquare },
          { id: 'alertas', label: `Alertas${kpis?.alertas_no_leidas ? ` (${kpis.alertas_no_leidas})` : ''}`, icon: Bell },
          { id: 'resumen', label: 'Resumen IA', icon: Sparkles },
          { id: 'config', label: 'Configuración', icon: Settings },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === t.id ? 'bg-white text-primary-600 shadow' : 'text-secondary-600 hover:text-secondary-900'
            }`}
          >
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </div>

      {/* Onboarding */}
      {sinConfigurar && tab === 'radar' && (
        <div className="card border-primary-200 bg-primary-50/50 p-6">
          <h3 className="mb-2 font-bold text-secondary-900">Bienvenido al Radar Electoral</h3>
          <p className="mb-4 text-sm text-secondary-700">
            Para empezar necesitas configurar a qué actores y temas le vamos a seguir el rastro. Agrega al
            candidato, sus rivales y los temas de la conversación, y después ejecuta el primer barrido.
          </p>
          <button onClick={() => setTab('config')} className="btn-primary">
            Configurar actores y temas
          </button>
        </div>
      )}

      {/* TAB: RADAR */}
      {tab === 'radar' && dashboard && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label={`Menciones (${dias} días)`} value={kpis?.total || 0} color="#E11D48" icon={Radar} />
            <StatCard label="Positivas" value={kpis?.positivas || 0} color="#16a34a" icon={ThumbsUp} />
            <StatCard label="Negativas" value={kpis?.negativas || 0} color="#dc2626" icon={ThumbsDown} />
            <StatCard label="Alertas sin leer" value={kpis?.alertas_no_leidas || 0} color="#D97706" icon={Bell} />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Volumen diario */}
            <div className="card p-4 lg:col-span-2">
              <h3 className="mb-4 font-semibold text-secondary-900">Volumen y sentimiento por día</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={dashboard.serie_diaria}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="fecha"
                    tickFormatter={(v: string) => v.slice(5)}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="positivas" name="Positivas" stackId="s" fill={COLORES_SENTIMIENTO.positivas} />
                  <Bar dataKey="neutras" name="Neutras" stackId="s" fill={COLORES_SENTIMIENTO.neutras} />
                  <Bar dataKey="negativas" name="Negativas" stackId="s" fill={COLORES_SENTIMIENTO.negativas} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Plataformas */}
            <div className="card p-4">
              <h3 className="mb-4 font-semibold text-secondary-900">Por plataforma</h3>
              {dashboard.por_plataforma.length === 0 ? (
                <p className="text-sm text-secondary-500">Sin datos aún.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={dashboard.por_plataforma.map((p) => ({
                        name: NOMBRE_PLATAFORMA[p.plataforma] || p.plataforma,
                        value: p.total,
                      }))}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={4}
                    >
                      {dashboard.por_plataforma.map((_, i) => (
                        <Cell key={i} fill={['#E11D48', '#4285F4', '#0ea5e9', '#FF4500', '#FF0000'][i % 5]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Share of voice */}
            <div className="card p-4">
              <h3 className="mb-4 font-semibold text-secondary-900">Share of voice (quién domina la conversación)</h3>
              {dashboard.share_of_voice.length === 0 ? (
                <p className="text-sm text-secondary-500">Sin actores asociados todavía.</p>
              ) : (
                <div className="space-y-3">
                  {dashboard.share_of_voice.slice(0, 8).map((a) => {
                    const max = dashboard.share_of_voice[0].total || 1;
                    return (
                      <div key={a.actor_id}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="font-medium text-secondary-800">
                            {a.nombre}
                            <span className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              a.tipo === 'propio' ? 'bg-green-100 text-green-700' : a.tipo === 'rival' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                            }`}>
                              {TIPO_ACTOR_LABEL[a.tipo] || a.tipo}
                            </span>
                          </span>
                          <span className="text-secondary-600">{a.total}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-secondary-100">
                          <div
                            className={`h-full rounded-full ${a.tipo === 'rival' ? 'bg-red-500' : 'bg-primary-600'}`}
                            style={{ width: `${(a.total / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Top temas */}
            <div className="card p-4">
              <h3 className="mb-4 font-semibold text-secondary-900">Temas calientes</h3>
              {dashboard.top_temas.length === 0 ? (
                <p className="text-sm text-secondary-500">Aún no hay temas detectados. Los genera la IA al analizar menciones.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {dashboard.top_temas.map((t) => (
                    <span
                      key={t.tema}
                      className="rounded-full bg-secondary-100 px-3 py-1 text-sm font-medium text-secondary-800"
                      title={`${t.total} menciones`}
                    >
                      {t.tema} <span className="text-xs text-secondary-500">({t.total})</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Últimas menciones */}
            <div className="card p-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-secondary-900">Últimas menciones</h3>
                <button onClick={() => setTab('menciones')} className="text-xs font-semibold text-primary-600 hover:underline">
                  Ver todas →
                </button>
              </div>
              <div className="max-h-80 space-y-2 overflow-y-auto">
                {dashboard.ultimas.length === 0 && (
                  <p className="text-sm text-secondary-500">Sin menciones aún. Ejecuta un barrido.</p>
                )}
                {dashboard.ultimas.slice(0, 10).map((m) => (
                  <a
                    key={m.id}
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-lg border border-secondary-100 p-2 hover:bg-secondary-50"
                  >
                    <div className="mb-1 flex items-center gap-1">{chipPlataforma(m.plataforma)} {chipSentimiento(m.sentimiento)}</div>
                    <p className="line-clamp-2 text-xs text-secondary-800">{m.titulo}</p>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: MENCIONES */}
      {tab === 'menciones' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <select value={filtroPlataforma} onChange={(e) => setFiltroPlataforma(e.target.value)} className="input">
              <option value="">Todas las plataformas</option>
              <option value="gdelt">Noticias (GDELT)</option>
              <option value="google_news">Google News</option>
              <option value="medio">Medios (RSS)</option>
              <option value="reddit">Reddit</option>
              <option value="youtube">YouTube</option>
            </select>
            <select value={filtroSentimiento} onChange={(e) => setFiltroSentimiento(e.target.value)} className="input">
              <option value="">Todo sentimiento</option>
              <option value="positivo">Positivo</option>
              <option value="neutro">Neutro</option>
              <option value="negativo">Negativo</option>
            </select>
            <span className="self-center text-sm text-secondary-500">{totalMenciones} menciones</span>
          </div>
          <div className="space-y-3">
            {menciones.length === 0 && (
              <div className="card p-8 text-center text-secondary-500">No hay menciones con esos filtros.</div>
            )}
            {menciones.map((m) => (
              <div key={m.id} className="card p-4">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {chipPlataforma(m.plataforma)}
                  {chipSentimiento(m.sentimiento)}
                  {m.actor && (
                    <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700">
                      {m.actor.nombre}
                    </span>
                  )}
                  {Array.isArray(m.temas) &&
                    (m.temas as string[]).slice(0, 3).map((t) => (
                      <span key={t} className="rounded-full bg-secondary-100 px-2 py-0.5 text-xs text-secondary-600">#{t}</span>
                    ))}
                  <span className="ml-auto text-xs text-secondary-400">
                    {new Date(m.fecha_publicacion).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                </div>
                <a href={m.url} target="_blank" rel="noopener noreferrer" className="font-medium text-secondary-900 hover:text-primary-600">
                  {m.titulo}
                </a>
                {m.contenido && (
                  <p className="mt-1 line-clamp-2 text-sm text-secondary-600">{m.contenido}</p>
                )}
                <div className="mt-2 flex items-center gap-3 text-xs text-secondary-500">
                  {m.autor && <span>Por {m.autor}</span>}
                  {m.metricas?.score !== undefined && <span>▲ {m.metricas.score}</span>}
                  {m.metricas?.comments !== undefined && <span>💬 {m.metricas.comments}</span>}
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="ml-auto flex items-center gap-1 hover:text-primary-600">
                    Abrir <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ALERTAS */}
      {tab === 'alertas' && (
        <div className="space-y-3">
          {alertas.length === 0 && (
            <div className="card p-8 text-center text-secondary-500">
              Sin alertas. La IA genera alertas cuando detecta crisis, cobertura hostil o picos de conversación.
            </div>
          )}
          {alertas.map((a) => (
            <div
              key={a.id}
              className={`card border p-4 ${a.leida ? '' : 'border-l-4 border-l-red-500'} ${
                COLOR_ALERTA[a.severidad] || COLOR_ALERTA.baja
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase">{a.severidad}</span>
                <span className="text-xs opacity-70">· {a.tipo.replace(/_/g, ' ')}</span>
                {!a.leida && <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">NUEVA</span>}
                {a.resuelta && <CheckCircle2 size={14} className="text-green-600" />}
                <span className="ml-auto text-xs opacity-60">
                  {new Date(a.created_at).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
              <p className="mt-1 font-bold text-secondary-900">{a.titulo}</p>
              <p className="mt-1 text-sm">{a.detalle}</p>
              <div className="mt-3 flex gap-2">
                {!a.leida && (
                  <button onClick={() => marcarAlerta(a.id, { leida: true })} className="btn-secondary text-xs">
                    Marcar leída
                  </button>
                )}
                {!a.resuelta && (
                  <button onClick={() => marcarAlerta(a.id, { leida: true, resuelta: true })} className="btn-secondary text-xs">
                    Resolver
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: RESUMEN IA */}
      {tab === 'resumen' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-secondary-600">
              El resumen matutino se genera automáticamente a partir de las menciones analizadas.
            </p>
            <button onClick={generarResumen} disabled={generandoResumen} className="btn-primary flex items-center gap-2">
              <Bot size={16} className={generandoResumen ? 'animate-pulse' : ''} />
              {generandoResumen ? 'Generando...' : 'Generar resumen de hoy'}
            </button>
          </div>
          {dashboard?.resumen_ultimo ? (
            <div className="card p-6">
              <div className="mb-4 flex items-center gap-2 border-b border-secondary-100 pb-3">
                <Newspaper className="text-primary-600" size={20} />
                <h3 className="font-bold text-secondary-900">
                  Resumen del {new Date(dashboard.resumen_ultimo.fecha).toLocaleDateString('es-MX', { dateStyle: 'long' })}
                </h3>
              </div>
              <ResumenMarkdown texto={dashboard.resumen_ultimo.resumen} />
            </div>
          ) : (
            <div className="card p-8 text-center text-secondary-500">
              Aún no hay resumen. Ejecuta un barrido y genera el primero con el botón de arriba.
            </div>
          )}
        </div>
      )}

      {/* TAB: CONFIGURACIÓN */}
      {tab === 'config' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Actores */}
          <div className="card p-4">
            <h3 className="mb-1 font-bold text-secondary-900">Actores monitoreados</h3>
            <p className="mb-4 text-xs text-secondary-500">
              El candidato propio, rivales, instituciones o medios. Barrimos noticias y redes buscando sus nombres.
            </p>
            <form onSubmit={crearActor} className="mb-4 flex gap-2">
              <input
                value={nuevoActor.nombre}
                onChange={(e) => setNuevoActor({ ...nuevoActor, nombre: e.target.value })}
                placeholder="Nombre (ej. Rubén Rocha Mochis)"
                className="input"
              />
              <select
                value={nuevoActor.tipo}
                onChange={(e) => setNuevoActor({ ...nuevoActor, tipo: e.target.value })}
                className="input w-36"
              >
                <option value="propio">Nuestro</option>
                <option value="rival">Rival</option>
                <option value="institucion">Institución</option>
                <option value="medio">Medio</option>
              </select>
              <button type="submit" className="btn-primary flex items-center gap-1">
                <Plus size={16} /> Agregar
              </button>
            </form>
            <div className="space-y-2">
              {actores.length === 0 && <p className="text-sm text-secondary-500">Sin actores configurados.</p>}
              {actores.map((a) => (
                <div key={a.id} className="flex items-center gap-2 rounded-lg border border-secondary-100 p-2">
                  <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                    a.tipo === 'propio' ? 'bg-green-100 text-green-700' : a.tipo === 'rival' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {TIPO_ACTOR_LABEL[a.tipo] || a.tipo}
                  </span>
                  <span className="flex-1 text-sm font-medium text-secondary-800">{a.nombre}</span>
                  <span className="text-xs text-secondary-400">{a._count?.menciones || 0} menciones</span>
                  <button
                    onClick={async () => {
                      await socialListeningApi.deleteActor(a.id);
                      cargarConfig();
                    }}
                    className="text-secondary-400 hover:text-red-600"
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Keywords */}
          <div className="card p-4">
            <h3 className="mb-1 font-bold text-secondary-900">Keywords y temas</h3>
            <p className="mb-4 text-xs text-secondary-500">
              Palabras o hashtags de la conversación que quieres vigilar (ej. &quot;elecciones Sinaloa&quot;, &quot;#Morena&quot;).
            </p>
            <form onSubmit={crearKeyword} className="mb-4 flex gap-2">
              <input
                value={nuevaKeyword.termino}
                onChange={(e) => setNuevaKeyword({ ...nuevaKeyword, termino: e.target.value })}
                placeholder="Término (ej. elecciones Sinaloa 2027)"
                className="input"
              />
              <select
                value={nuevaKeyword.tipo}
                onChange={(e) => setNuevaKeyword({ ...nuevaKeyword, tipo: e.target.value })}
                className="input w-36"
              >
                <option value="keyword">Keyword</option>
                <option value="hashtag">Hashtag</option>
                <option value="tema">Tema</option>
              </select>
              <button type="submit" className="btn-primary flex items-center gap-1">
                <Plus size={16} /> Agregar
              </button>
            </form>
            <div className="space-y-2">
              {keywords.length === 0 && <p className="text-sm text-secondary-500">Sin keywords configuradas.</p>}
              {keywords.map((k) => (
                <div key={k.id} className="flex items-center gap-2 rounded-lg border border-secondary-100 p-2">
                  <span className="rounded bg-secondary-100 px-2 py-0.5 text-[10px] font-bold uppercase text-secondary-600">
                    {k.tipo}
                  </span>
                  <span className="flex-1 text-sm font-medium text-secondary-800">{k.termino}</span>
                  <button
                    onClick={async () => {
                      await socialListeningApi.deleteKeyword(k.id);
                      cargarConfig();
                    }}
                    className="text-secondary-400 hover:text-red-600"
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}