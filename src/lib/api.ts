import axios from 'axios';

// Cliente API base
// En el navegador usamos /api para aprovechar los rewrites de Next.js y evitar CORS.
// En SSR usamos NEXT_PUBLIC_API_URL directamente cuando existe.
const isBrowser = typeof window !== 'undefined';
export const api = axios.create({
  baseURL: isBrowser ? '/api' : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token y tenant
api.interceptors.request.use(
  (config) => {
    // En el navegador forzar URL absoluta al mismo origen para evitar problemas de baseURL
    if (typeof window !== 'undefined' && config.url && !config.url.startsWith('http')) {
      config.baseURL = `${window.location.origin}/api`;
    }

    // Si el body es FormData dejar que el navegador ponga el boundary correcto
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    // Obtener token del localStorage o cookie
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Agregar tenant ID si existe
    const tenantId = typeof window !== 'undefined' ? localStorage.getItem('tenantId') : null;
    if (tenantId) {
      config.headers['X-Tenant-ID'] = tenantId;
    }

    // Bypass Vercel Deployment Protection en producción
    const bypassSecret = process.env.NEXT_PUBLIC_VERCEL_AUTOMATION_BYPASS_SECRET;
    if (bypassSecret) {
      config.headers['x-vercel-protection-bypass'] = bypassSecret;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      const isLogin = url.includes('/auth/login');

      // No redirigir en endpoints de auth para que el flujo de sesión se maneje limpiamente
      const isAuthEndpoint = isLogin || url.includes('/auth/me');
      if (!isAuthEndpoint && typeof window !== 'undefined') {
        localStorage.removeItem('token');
        const isBrigada = window.location.pathname.startsWith('/brigada');
        window.location.href = isBrigada ? '/brigada/login' : '/login';
      }
    }
    return Promise.reject(error);
  }
);

// === API de Usuarios ===
export const usersApi = {
  getAll: () => api.get('/users'),
  getOne: (id: string) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: string, data: any) => api.patch(`/users/${id}`, data),
  deactivate: (id: string) => api.patch(`/users/${id}/desactivar`),
  delete: (id: string) => api.delete(`/users/${id}`),
  resendInvitation: (id: string) => api.post(`/users/${id}/reenviar-invitacion`),
  getPermisosSchema: () => api.get('/users/permisos/schema'),
};

// === API de Admin Central ===
export const adminApi = {
  getProjects: () => api.get('/admin/projects'),
  createProject: (data: any) => api.post('/admin/projects', data),
  getProject: (id: string) => api.get(`/admin/projects/${id}`),
  updateProject: (id: string, data: any) => api.patch(`/admin/projects/${id}`, data),
  deleteProject: (id: string) => api.delete(`/admin/projects/${id}`),
};

// === API de Tenants ===
export const tenantsApi = {
  getBySlug: (slug: string) => api.get(`/tenants/${slug}`),
  getLanding: (slug: string) => api.get(`/tenants/${slug}/landing`),
  getStats: (slug: string) => api.get(`/tenants/${slug}/stats`),
  create: (data: any) => api.post('/tenants', data),
};

// === API de Votantes ===
export const votantesApi = {
  getAll: (filters?: any) => api.get('/votantes', { params: filters }),
  getOne: (id: string) => api.get(`/votantes/${id}`),
  create: (data: any) => api.post('/votantes', data),
  update: (id: string, data: any) => api.patch(`/votantes/${id}`, data),
  getStats: () => api.get('/votantes/stats'),
  importar: (votantes: any[]) => api.post('/votantes/importar', { votantes }),
};


// === API de Auth ===
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  loginBrigada: (telefono: string, pin: string) =>
    api.post('/auth/brigada/login', { telefono, pin }),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// === API de CRM ===
export const crmApi = {
  getConversaciones: (filters?: any) => api.get('/crm/conversaciones', { params: filters }),
  getMensajes: (filters?: any) => api.get('/crm/mensajes', { params: filters }),
  enviarMensaje: (data: any) => api.post('/crm/mensajes', data),
  marcarLeido: (id: string) => api.patch(`/crm/mensajes/${id}/leido`),
  getStats: () => api.get('/crm/stats'),
  // Canales CRM
  getCanales: (soloActivos = false) =>
    api.get('/crm/canales', { params: { solo_activos: soloActivos } }),
  getCanal: (id: string) => api.get(`/crm/canales/${id}`),
  createCanal: (data: any) => api.post('/crm/canales', data),
  updateCanal: (id: string, data: any) => api.patch(`/crm/canales/${id}`, data),
  deleteCanal: (id: string) => api.delete(`/crm/canales/${id}`),
};

// === API de Apoyos ===
export const apoyosApi = {
  getAll: (filters?: any) => api.get('/apoyos', { params: filters }),
  create: (data: any) => api.post('/apoyos', data),
  getStats: () => api.get('/apoyos/stats'),
};

export const eventosApi = {
  getAll: (filters?: any) => api.get('/eventos', { params: filters }),
  getProximos: () => api.get('/eventos/proximos'),
  getOne: (id: string) => api.get(`/eventos/${id}`),
  create: (data: any) => api.post('/eventos', data),
  update: (id: string, data: any) => api.patch(`/eventos/${id}`, data),
  registrarAsistencia: (eventoId: string, data: any) =>
    api.post(`/eventos/${eventoId}/asistencias`, data),
  eliminarAsistencia: (eventoId: string, votanteId: string) =>
    api.delete(`/eventos/${eventoId}/asistencias/${votanteId}`),
};

// === API de Zonas ===
export const zonasApi = {
  getAll: () => api.get('/zonas'),
  getOne: (id: string) => api.get(`/zonas/${id}`),
};

// === API de Líderes ===
export const lideresApi = {
  getAll: (filters?: any) => api.get('/lideres', { params: filters }),
  getOne: (id: string) => api.get(`/lideres/${id}`),
  create: (data: any) => api.post('/lideres', data),
  update: (id: string, data: any) => api.patch(`/lideres/${id}`, data),
  delete: (id: string) => api.delete(`/lideres/${id}`),
  updateScore: (id: string, score: number) => api.patch(`/lideres/${id}/score`, { score }),
  getStats: () => api.get('/lideres/stats/resumen'),
  getGeoJsonInfluencia: (radioM = 500) =>
    api.get('/lideres/geojson/influencia', { params: { radio_m: radioM } }),
};

// === API de Boletines ===
export const boletinesApi = {
  getAll: () => api.get('/boletines'),
  create: (data: any) => api.post('/boletines', data),
  generar: (tipo: 'boletin' | 'redes', contexto: ContextoGeneracion) =>
    api.post('/boletines/generar', { tipo, ...contexto }),
  update: (id: string, data: any) => api.patch(`/boletines/${id}`, data),
  delete: (id: string) => api.delete(`/boletines/${id}`),
  aprobar: (id: string) => api.patch(`/boletines/${id}/aprobar`),
  rechazar: (id: string) => api.patch(`/boletines/${id}/rechazar`),
};

// === API de Llamadas Automáticas ===
export const llamadasApi = {
  getCampanas: () => api.get('/llamadas/campanas'),
  getCampana: (id: string) => api.get(`/llamadas/campanas/${id}`),
  createCampana: (data: any) => api.post('/llamadas/campanas', data),
  updateCampana: (id: string, data: any) => api.patch(`/llamadas/campanas/${id}`, data),
  deleteCampana: (id: string) => api.delete(`/llamadas/campanas/${id}`),
  importarVotantes: (id: string, votante_ids: string[]) =>
    api.post(`/llamadas/campanas/${id}/importar`, { votante_ids }),
  getLlamadas: (campanaId: string) => api.get(`/llamadas/campanas/${campanaId}/llamadas`),
  iniciarLlamada: (campanaId: string, votante_id: string) =>
    api.post(`/llamadas/campanas/${campanaId}/llamadas`, { votante_id }),
};

// === API de INE ===
export const ineApi = {
  getBitacora: () => api.get('/ine/bitacora'),
  registrar: (data: any) => api.post('/ine/bitacora', data),
  exportar: () => api.get('/ine/exportar', { responseType: 'blob' }),
};

// === API de Uploads ===
export const uploadsApi = {
  uploadFoto: (file: File) => {
    const formData = new FormData();
    formData.append('foto', file);
    return api.post('/uploads/foto', formData);
  },
};

// === API de Peticiones ===
export const peticionesApi = {
  getAll: (filters?: any) => api.get('/peticiones', { params: filters }),
  getOne: (id: string) => api.get(`/peticiones/${id}`),
  create: (data: any) => api.post('/peticiones', data),
  update: (id: string, data: any) => api.patch(`/peticiones/${id}`, data),
  updateEstatus: (id: string, estatus: string, comentario?: string) =>
    api.patch(`/peticiones/${id}/estatus`, { estatus, comentario }),
  addEvidencia: (id: string, data: any) => api.post(`/peticiones/${id}/evidencias`, data),
  delete: (id: string) => api.delete(`/peticiones/${id}`),
};

// === API de Notificaciones ===
export const notificacionesApi = {
  getAll: (params?: any) => api.get('/notificaciones', { params }),
  getNoLeidas: () => api.get('/notificaciones/no-leidas'),
  marcarLeida: (id: string) => api.patch(`/notificaciones/${id}/leida`),
  leerTodas: () => api.patch('/notificaciones/leer-todas'),
};

// === API de Candidato ===
export interface ContextoGeneracion {
  tema?: string;
  que?: string;
  quien?: string;
  como?: string;
  cuando?: string;
  donde?: string;
  por_que?: string;
  para_que?: string;
}

export const candidatoApi = {
  getPerfil: () => api.get('/candidato/perfil'),
  upsertPerfil: (data: any) => api.post('/candidato/perfil', data),
  analizar: (transcribir_video = false) => api.post('/candidato/perfil/analizar', { transcribir_video }),
  generarContenido: (tipo: 'boletin' | 'redes', contexto: ContextoGeneracion) =>
    api.post('/candidato/generar', { tipo, ...contexto }),
};

// === API de Resultados Históricos ===
export const resultadosHistoricosApi = {
  getAll: (filters?: any) => api.get('/resultados-historicos', { params: filters }),
  getResumen: () => api.get('/resultados-historicos/resumen'),
  getTipos: () => api.get('/resultados-historicos/tipos'),
  getCruce: (params: { tipo_eleccion: string; tipo_historico?: string; anios?: number[]; partidos_bloque?: string[] }) =>
    api.get('/resultados-historicos/cruce', { params }),
  preview: (formData: FormData) => api.post('/resultados-historicos/preview', formData),
  importar: (formData: FormData) => api.post('/resultados-historicos/importar', formData),
  eliminarLote: (data: any) => api.delete('/resultados-historicos/lote', { data }),
  previewRaw: (formData: FormData) => api.post('/resultados-historicos/preview-raw', formData),
  sugerirMapeo: (formData: FormData) => api.post('/resultados-historicos/sugerir-mapeo', formData),
};

// === API de Encuestas ===
export const encuestasApi = {
  getAll: (filters?: any) => api.get('/encuestas', { params: filters }),
  getOne: (id: string) => api.get(`/encuestas/${id}`),
  create: (data: any) => api.post('/encuestas', data),
  update: (id: string, data: any) => api.patch(`/encuestas/${id}`, data),
  delete: (id: string) => api.delete(`/encuestas/${id}`),
  updateStatus: (id: string, status: string) => api.patch(`/encuestas/${id}/estatus`, { status }),
  getRespuestas: (id: string, filters?: any) => api.get(`/encuestas/${id}/respuestas`, { params: filters }),
  createRespuesta: (id: string, data: any) => api.post(`/encuestas/${id}/respuestas`, data),
  getResumen: (id: string) => api.get(`/encuestas/${id}/resumen`),
  // Flujo público
  getPublica: (slug: string, id: string) => api.get(`/encuestas/publica/${slug}/${id}`),
  enviarRespuestaPublica: (slug: string, id: string, data: any) => api.post(`/encuestas/publica/${slug}/${id}/respuestas`, data),
  // Contactos y compartir
  getContactos: (id: string, filters?: any) => api.get(`/encuestas/${id}/contactos`, { params: filters }),
  importarContactos: (id: string, formData: FormData) => api.post(`/encuestas/${id}/contactos/importar`, formData),
  compartir: (id: string, data: any) => api.post(`/encuestas/${id}/compartir`, data),
  getEnvios: (id: string) => api.get(`/encuestas/${id}/envios`),
};

// === API de Casillas ===
export const casillasApi = {
  getAll: (filters?: any) => api.get('/casillas', { params: filters }),
  getOne: (id: string) => api.get(`/casillas/${id}`),
  getResultadosHistoricos: (id: string) => api.get(`/casillas/${id}/resultados`),
  create: (data: any) => api.post('/casillas', data),
  update: (id: string, data: any) => api.patch(`/casillas/${id}`, data),
  delete: (id: string) => api.delete(`/casillas/${id}`),
  updateStatus: (id: string, status: string, incidencia?: string) =>
    api.patch(`/casillas/${id}/estatus`, { status, incidencia }),
  importar: (formData: FormData) => api.post('/casillas/importar', formData),
};

// === API de Monitoreo ===
export const monitoreoApi = {
  getResumen: () => api.get('/monitoreo/resumen'),
  getCasillas: (filters?: any) => api.get('/monitoreo/casillas', { params: filters }),
  getIncidencias: () => api.get('/monitoreo/incidencias'),
};

// === API de Proyección ===
export const proyeccionApi = {
  getResumen: (params?: any) => api.get('/proyeccion/resumen', { params }),
  getSecciones: (params?: any) => api.get('/proyeccion/secciones', { params }),
  getMetas: (filters?: any) => api.get('/proyeccion/metas', { params: filters }),
  createMeta: (data: any) => api.post('/proyeccion/metas', data),
  updateMeta: (id: string, data: any) => api.patch(`/proyeccion/metas/${id}`, data),
  deleteMeta: (id: string) => api.delete(`/proyeccion/metas/${id}`),
};

// === API de Inteligencia Electoral ===
export const inteligenciaElectoralApi = {
  // Partidos
  getPartidos: () => api.get('/inteligencia-electoral/partidos'),
  createPartido: (data: any) => api.post('/inteligencia-electoral/partidos', data),
  updatePartido: (id: string, data: any) => api.patch(`/inteligencia-electoral/partidos/${id}`, data),
  deletePartido: (id: string) => api.delete(`/inteligencia-electoral/partidos/${id}`),

  // Elecciones
  getElecciones: (activas?: boolean) => api.get('/inteligencia-electoral/elecciones', { params: { activas } }),
  getEleccion: (id: string) => api.get(`/inteligencia-electoral/elecciones/${id}`),
  createEleccion: (data: any) => api.post('/inteligencia-electoral/elecciones', data),
  updateEleccion: (id: string, data: any) => api.patch(`/inteligencia-electoral/elecciones/${id}`, data),
  deleteEleccion: (id: string) => api.delete(`/inteligencia-electoral/elecciones/${id}`),

  // Actores
  getActores: (eleccionId: string) => api.get(`/inteligencia-electoral/elecciones/${eleccionId}/actores`),
  createActor: (eleccionId: string, data: any) => api.post(`/inteligencia-electoral/elecciones/${eleccionId}/actores`, data),
  updateActor: (id: string, data: any) => api.patch(`/inteligencia-electoral/actores/${id}`, data),
  deleteActor: (id: string) => api.delete(`/inteligencia-electoral/actores/${id}`),

  // Plantilla, sábana y carga
  descargarPlantilla: (eleccionId: string) =>
    api.get(`/inteligencia-electoral/elecciones/${eleccionId}/plantilla`, { responseType: 'blob' }),
  descargarSabana: (eleccionId: string) =>
    api.get(`/inteligencia-electoral/elecciones/${eleccionId}/sabana`, { responseType: 'blob' }),
  cargarExcel: (eleccionId: string, formData: FormData) =>
    api.post(`/inteligencia-electoral/elecciones/${eleccionId}/cargar-excel`, formData),

  // Vincular histórico ya cargado a una elección
  vincularHistorico: (eleccionId: string, data: { anio?: number; tipo_historico?: string; tipo_eleccion?: string; estado_id?: number; municipio_id?: number }) =>
    api.post(`/inteligencia-electoral/elecciones/${eleccionId}/vincular-historico`, data),

  // Análisis
  getSecciones: (eleccionId: string) => api.get(`/inteligencia-electoral/elecciones/${eleccionId}/secciones`),
  getSeccionesDesdeHistorico: (eleccionId: string, params?: { anio?: number; tipo_historico?: string; tipo_eleccion?: string; estado_id?: number; municipio_id?: number }) =>
    api.get(`/inteligencia-electoral/elecciones/${eleccionId}/historico-secciones`, { params }),
  getMapaSecciones: (eleccionId: string) => api.get(`/inteligencia-electoral/elecciones/${eleccionId}/mapa-secciones`),
  analizarSeccion: (eleccionId: string, seccion: string) =>
    api.post(`/inteligencia-electoral/elecciones/${eleccionId}/analizar-seccion/${seccion}`),

  // Estado / detección automática
  getEstadoInteligencia: (eleccionId: string) =>
    api.get(`/inteligencia-electoral/elecciones/${eleccionId}/estado`),

  // Consultor IA
  consultarIA: (data: {
    pregunta: string;
    contextoCampana?: Record<string, any>;
    eleccionId?: string;
    actorPrincipalId?: string;
    fuentes?: Record<string, boolean>;
    filtroTerritorial?: { tipo: string; valor: string };
    historicoSeleccion?: {
      anio?: number;
      tipo_historico?: string;
      tipo_eleccion?: string;
      estado_id?: number;
      municipio_id?: number;
    };
    rival?: { nombre?: string; partido?: string; votos_historicos?: number };
  }) => api.post('/inteligencia-electoral/consultar-ia', data),
  getHistoricosDisponibles: () => api.get('/inteligencia-electoral/historicos-disponibles'),
  getHistoricoResumen: (params?: { anio?: number; tipo_historico?: string; tipo_eleccion?: string; estado_id?: number; municipio_id?: number }) =>
    api.get('/inteligencia-electoral/historico-resumen', { params }),
};

// === API de Fichas Seccionales ===
export const fichasApi = {
  getSecciones: () => api.get('/fichas-seccionales/secciones'),
  getFicha: (seccion: string) => api.get(`/fichas-seccionales/${seccion}`),
  getComparativa: (secciones: string[]) => api.post('/fichas-seccionales/comparativa', { secciones }),
  descargarPdf: (seccion: string) =>
    api.get(`/fichas-seccionales/${seccion}/pdf`, { responseType: 'blob' }),
};

// === API de Opositores ===
export const opositoresApi = {
  getAll: () => api.get('/opositores'),
  create: (data: any) => api.post('/opositores', data),
  update: (id: string, data: any) => api.patch(`/opositores/${id}`, data),
  delete: (id: string) => api.delete(`/opositores/${id}`),
};

// === API de Análisis Ejecutivo ===
export const analisisEjecutivoApi = {
  generarHistoricoPdf: () =>
    api.get('/analisis-ejecutivo/historico/pdf', { responseType: 'blob' }),
};

// === API de Data México ===
export const dataApi = {
  getIndicadores: (filters?: { categoria?: string; periodo?: string; subcategoria?: string }) =>
    api.get('/data/indicadores', { params: filters }),
  getResumen: () => api.get('/data/resumen'),
  getCruce: (indicadorA: string, indicadorB: string, periodo?: string) =>
    api.get('/data/cruce', { params: { indicadorA, indicadorB, periodo } }),
  create: (data: any) => api.post('/data/indicadores', data),
  update: (id: string, data: any) => api.patch(`/data/indicadores/${id}`, data),
  delete: (id: string) => api.delete(`/data/indicadores/${id}`),
};

// === API de Mapa Territorial ===
export const mapaApi = {
  getCapas: () => api.get('/mapas/capas'),
  getGeoJson: (capas: string[], params?: any) =>
    api.get('/mapas/geojson', { params: { capas: capas.join(','), ...params } }),
  getGeoJsonCapa: (capa: string, params?: any) =>
    api.get(`/mapas/geojson/${capa}`, { params }),
  getEstadisticas: (nivel: 'seccion' | 'zona' = 'seccion') =>
    api.get('/mapas/estadisticas', { params: { nivel } }),
  createCapa: (data: any) => api.post('/mapas/capas', data),
  updateCapa: (id: string, data: any) => api.patch(`/mapas/capas/${id}`, data),
  updateEstilosCapa: (id: string, estilos: Record<string, { color?: string; nombre?: string }>) => api.patch(`/mapas/capas/${id}/estilos`, { estilos }),
  getFeatures: (capaId: string, params?: { q?: string; limit?: number; offset?: number }) =>
    api.get(`/mapas/capas/${capaId}/features`, { params }),
  getFeature: (capaId: string, featureId: string) =>
    api.get(`/mapas/capas/${capaId}/features/${featureId}`),
  updateFeature: (capaId: string, featureId: string, data: any) =>
    api.patch(`/mapas/capas/${capaId}/features/${featureId}`, data),
  cruceFeature: (capaId: string, featureId: string) =>
    api.post(`/mapas/capas/${capaId}/features/${featureId}/cruce`),
  deleteCapa: (id: string) => api.delete(`/mapas/capas/${id}`),
  subirCapa: (formData: FormData) => api.post('/mapas/subir', formData),
  agregarFeatures: (capaId: string, geojson: any) => api.post(`/mapas/capas/${capaId}/features`, { geojson }),
  getSeccionesINE: (estado_id?: string | number, municipio_id?: string | number) => api.get('/mapas/secciones-ine', { params: { estado_id, municipio_id } }),
  importarSeccionesINE: (formData: FormData) => api.post('/mapas/secciones-ine/importar', formData),
  importarSeccionesExcel: (formData: FormData) => api.post('/mapas/secciones/importar-excel', formData),
  buscarGlobal: (q: string, limit = 15, tipo?: string) =>
    api.get('/mapas/buscar-global', { params: { q, limit, tipo } }),
  detalleTerritorial: (data: { tipo: string; id: string; nombre: string; geometry: any; estado_id?: number; municipio_id?: number; seccion?: string; clave?: string }) =>
    api.post('/mapas/buscar-global/detalle', data),
};

// === API del Radar Electoral (Social Listening) ===
export const socialListeningApi = {
  getDashboard: (dias = 7) => api.get('/social-listening/dashboard', { params: { dias } }),
  getMenciones: (filtros?: { plataforma?: string; sentimiento?: string; actor_id?: string; q?: string; limit?: number; offset?: number }) =>
    api.get('/social-listening/menciones', { params: filtros }),
  ejecutarBarrido: () => api.post('/social-listening/barrido'),
  getActores: () => api.get('/social-listening/actores'),
  createActor: (data: any) => api.post('/social-listening/actores', data),
  updateActor: (id: string, data: any) => api.patch(`/social-listening/actores/${id}`, data),
  deleteActor: (id: string) => api.delete(`/social-listening/actores/${id}`),
  getKeywords: () => api.get('/social-listening/keywords'),
  createKeyword: (data: any) => api.post('/social-listening/keywords', data),
  updateKeyword: (id: string, data: any) => api.patch(`/social-listening/keywords/${id}`, data),
  deleteKeyword: (id: string) => api.delete(`/social-listening/keywords/${id}`),
  getAlertas: (soloNoLeidas?: boolean) => api.get('/social-listening/alertas', { params: { soloNoLeidas } }),
  marcarAlerta: (id: string, data: { leida?: boolean; resuelta?: boolean }) =>
    api.patch(`/social-listening/alertas/${id}`, data),
  getResumen: (fecha?: string) => api.get('/social-listening/resumen', { params: { fecha } }),
  getResumenes: () => api.get('/social-listening/resumenes'),
  generarResumen: (fecha?: string) => api.post('/social-listening/resumen/generar', { fecha }),
};
