'use client';

import { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { blogPostsApi, blogCategoriasApi, blogAutoresApi } from '@/lib/blog-api';

const QuillEditor = dynamic(() => import('./QuillEditor'), { ssr: false });

interface PublicacionFormProps {
  initialData?: {
    id: string;
    titulo: string;
    subtitulo: string;
    contenido: string;
    imagen_portada: string | null;
    publicado: boolean;
    slug: string;
    categoria_id?: string | null;
    autor_id?: string | null;
  };
}

export default function PublicacionForm({ initialData }: PublicacionFormProps) {
  const router = useRouter();
  const isEdit = !!initialData;
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    titulo: initialData?.titulo || '',
    subtitulo: initialData?.subtitulo || '',
    contenido: initialData?.contenido || '',
    imagen_portada: initialData?.imagen_portada || '',
    publicado: initialData?.publicado ?? false,
    slug: initialData?.slug || '',
    categoria_id: initialData?.categoria_id || '',
    autor_id: initialData?.autor_id || '',
  });

  // Catálogos de categorías y autores
  const [categorias, setCategorias] = useState<{ id: string; nombre: string }[]>([]);
  const [autores, setAutores] = useState<{ id: string; nombre: string }[]>([]);
  const [mostrarNuevaCategoria, setMostrarNuevaCategoria] = useState(false);
  const [mostrarNuevoAutor, setMostrarNuevoAutor] = useState(false);
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [nuevoAutor, setNuevoAutor] = useState('');
  const [creando, setCreando] = useState(false);

  useEffect(() => {
    blogCategoriasApi
      .getAll()
      .then((res) => setCategorias(res.data))
      .catch(() => {});
    blogAutoresApi
      .getAll()
      .then((res) => setAutores(res.data))
      .catch(() => {});
  }, []);

  const crearCategoria = async () => {
    const nombre = nuevaCategoria.trim();
    if (!nombre) {
      alert('Escribe el nombre de la categoría');
      return;
    }
    setCreando(true);
    try {
      const res = await blogCategoriasApi.create(nombre);
      setCategorias((prev) => [...prev, res.data].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      setForm((prev) => ({ ...prev, categoria_id: res.data.id }));
      setNuevaCategoria('');
      setMostrarNuevaCategoria(false);
      alert(`Categoría "${res.data.nombre}" creada y seleccionada`);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al crear la categoría');
    } finally {
      setCreando(false);
    }
  };

  const crearAutor = async () => {
    const nombre = nuevoAutor.trim();
    if (!nombre) {
      alert('Escribe el nombre del autor');
      return;
    }
    setCreando(true);
    try {
      const res = await blogAutoresApi.create(nombre);
      setAutores((prev) => [...prev, res.data].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      setForm((prev) => ({ ...prev, autor_id: res.data.id }));
      setNuevoAutor('');
      setMostrarNuevoAutor(false);
      alert(`Autor "${res.data.nombre}" creado y seleccionado`);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al crear el autor');
    } finally {
      setCreando(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titulo.trim()) {
      alert('El título es obligatorio');
      return;
    }

    setSaving(true);
    try {
      const data = {
        titulo: form.titulo,
        subtitulo: form.subtitulo || undefined,
        contenido: form.contenido,
        imagen_portada: form.imagen_portada || undefined,
        publicado: form.publicado,
        slug: form.slug || undefined,
        categoria_id: form.categoria_id || null,
        autor_id: form.autor_id || null,
      };

      if (isEdit) {
        await blogPostsApi.update(initialData.id, data);
        alert('Publicación actualizada correctamente');
      } else {
        await blogPostsApi.create(data);
        alert('Publicación creada correctamente');
        router.push('/admin/blog');
      }
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Error al guardar la publicación');
    } finally {
      setSaving(false);
    }
  };

  const handlePortadaChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setForm((prev) => ({ ...prev, imagen_portada: base64 }));
        setUploading(false);
      };
      reader.onerror = () => {
        alert('Error al procesar la imagen de portada');
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch {
      alert('Error al procesar la imagen de portada');
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 lg:px-12">
      <div className="mb-6 flex items-center gap-2 text-sm text-white/40">
        <Link href="/admin/blog" className="transition hover:text-white">← Panel</Link>
        <span>/</span>
        <span className="text-white">{isEdit ? 'Editar publicación' : 'Nueva publicación'}</span>
      </div>

      <h1 className="mb-8 text-2xl font-black text-white">
        {isEdit ? 'Editar publicación' : 'Nueva publicación'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Título */}
        <div>
          <label className="mb-1 block text-sm font-medium text-white/70">Título *</label>
          <input
            type="text"
            required
            value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
            placeholder="Título del artículo"
          />
        </div>

        {/* Subtítulo */}
        <div>
          <label className="mb-1 block text-sm font-medium text-white/70">Subtítulo</label>
          <input
            type="text"
            value={form.subtitulo}
            onChange={(e) => setForm({ ...form, subtitulo: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
            placeholder="Subtítulo o bajada"
          />
        </div>

        {/* Slug */}
        <div>
          <label className="mb-1 block text-sm font-medium text-white/70">Slug (URL)</label>
          <input
            type="text"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
            placeholder="se-genera-automaticamente-desde-el-titulo"
          />
          <p className="mt-1 text-xs text-white/30">Deja en blanco para generar automáticamente desde el título</p>
        </div>

        {/* Categoría y Autor */}
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-white/70">Categoría</label>
            <select
              value={form.categoria_id}
              onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-[#d73216] focus:outline-none"
            >
              <option value="">Sin categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
            {!mostrarNuevaCategoria ? (
              <button
                type="button"
                onClick={() => setMostrarNuevaCategoria(true)}
                className="mt-1 text-xs font-medium text-[#d73216] transition hover:text-[#ff6a4d]"
              >
                ＋ Crear nueva categoría
              </button>
            ) : (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  autoFocus
                  value={nuevaCategoria}
                  onChange={(e) => setNuevaCategoria(e.target.value)}
                  placeholder="Nombre de la categoría"
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={crearCategoria}
                  disabled={creando}
                  className="rounded-lg bg-[#d73216] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#b82412] disabled:opacity-50"
                >
                  {creando ? '...' : 'Crear'}
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-white/70">Autor</label>
            <select
              value={form.autor_id}
              onChange={(e) => setForm({ ...form, autor_id: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-[#d73216] focus:outline-none"
            >
              <option value="">Estrato (sin autor personal)</option>
              {autores.map((a) => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </select>
            {!mostrarNuevoAutor ? (
              <button
                type="button"
                onClick={() => setMostrarNuevoAutor(true)}
                className="mt-1 text-xs font-medium text-[#d73216] transition hover:text-[#ff6a4d]"
              >
                ＋ Crear nuevo autor
              </button>
            ) : (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  autoFocus
                  value={nuevoAutor}
                  onChange={(e) => setNuevoAutor(e.target.value)}
                  placeholder="Nombre del autor"
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={crearAutor}
                  disabled={creando}
                  className="rounded-lg bg-[#d73216] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#b82412] disabled:opacity-50"
                >
                  {creando ? '...' : 'Crear'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Imagen de portada */}
        <div>
          <label className="mb-2 block text-sm font-medium text-white/70">Imagen de portada</label>
          {form.imagen_portada && (
            <div className="mb-3 overflow-hidden rounded-lg border border-white/10">
              <Image
                src={form.imagen_portada}
                alt="Portada"
                width={600}
                height={300}
                className="h-auto w-full object-cover"
              />
            </div>
          )}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/70 transition hover:bg-white/10"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            {uploading ? 'Subiendo...' : 'Subir imagen de portada'}
            <input type="file" accept="image/*" className="hidden" onChange={handlePortadaChange} />
          </label>
        </div>

        {/* Contenido */}
        <div>
          <label className="mb-2 block text-sm font-medium text-white/70">Contenido</label>
          <QuillEditor
            value={form.contenido}
            onChange={(html) => setForm((prev) => ({ ...prev, contenido: html }))}
            placeholder="Escribe el contenido del artículo..."
          />
        </div>

        {/* Toggle publicado */}
        <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-3">
          <input
            id="publicado"
            type="checkbox"
            checked={form.publicado}
            onChange={(e) => setForm({ ...form, publicado: e.target.checked })}
            className="h-4 w-4 accent-[#d73216]"
          />
          <label htmlFor="publicado" className="text-sm font-medium text-white">
            Publicado (visible en el sitio)
          </label>
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-3 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#d73216] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#b82412] disabled:opacity-50"
          >
            {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear publicación'}
          </button>
          <Link
            href="/admin/blog"
            className="rounded-lg border border-white/10 px-6 py-2.5 text-sm font-medium text-white/70 transition hover:text-white"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
