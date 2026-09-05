'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { blogAuthApi, blogPostsApi } from '@/lib/blog-api';

interface Publicacion {
  id: string;
  slug: string;
  titulo: string;
  subtitulo: string | null;
  imagen_portada: string | null;
  publicado: boolean;
  vistas: number;
  created_at: string;
  categoria: { nombre: string; slug: string } | null;
  autor: { nombre: string } | null;
}

export default function AdminBlogPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [posts, setPosts] = useState<Publicacion[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('blog_token');
    if (stored) {
      setToken(stored);
      loadPosts(stored);
    } else {
      setLoading(false);
    }
  }, []);

  const loadPosts = async (tk: string) => {
    try {
      const res = await blogPostsApi.getAll();
      setPosts(res.data);
    } catch {
      // Token inválido
      localStorage.removeItem('blog_token');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await blogAuthApi.login(loginForm.email, loginForm.password);
      const newToken = res.data.access_token;
      localStorage.setItem('blog_token', newToken);
      setToken(newToken);
      await loadPosts(newToken);
    } catch (err: any) {
      setLoginError(err.response?.data?.message || 'Credenciales inválidas');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('blog_token');
    setToken(null);
    setPosts([]);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta publicación permanentemente?')) return;
    try {
      await blogPostsApi.delete(id);
      setPosts(posts.filter((p) => p.id !== id));
    } catch {
      alert('Error al eliminar la publicación');
    }
  };

  const togglePublicado = async (post: Publicacion) => {
    try {
      await blogPostsApi.update(post.id, { publicado: !post.publicado });
      setPosts(posts.map((p) => (p.id === post.id ? { ...p, publicado: !p.publicado } : p)));
    } catch {
      alert('Error al cambiar el estado de la publicación');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#16171e]">
        <div className="text-white/60">Cargando...</div>
      </div>
    );
  }

  // ==================== LOGIN ====================
  if (!token) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#16171e] px-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <Image src="/estratobcl.svg" alt="ESTRATO" width={160} height={68} className="mx-auto h-10 w-auto" />
            <h1 className="mt-6 text-2xl font-black text-white">Panel de Publicaciones</h1>
            <p className="mt-2 text-sm text-white/50">Acceso exclusivo para administradores</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-400">{loginError}</div>
            )}
            <div>
              <label className="mb-1 block text-sm font-medium text-white/70">Email</label>
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
                placeholder="admin@estrato.lat"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-white/70">Contraseña</label>
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-[#d73216] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#b82412]"
            >
              Entrar
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-sm text-white/40 transition hover:text-white">
              ← Volver a estrato.lat
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ==================== LISTADO ====================
  return (
    <main className="min-h-screen bg-[#16171e]">
      <nav className="border-b border-white/5 bg-[#15161d]/80 px-6 py-4 backdrop-blur-sm lg:px-12">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/estratobcl.svg" alt="ESTRATO" width={120} height={50} className="h-8 w-auto" />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-white/70 transition hover:text-white"
            >
              Ver sitio
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-white/70 transition hover:text-white"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-white">Publicaciones</h1>
            <p className="text-sm text-white/50">Administra los artículos del blog</p>
          </div>
          <Link
            href="/admin/blog/nuevo"
            className="inline-flex items-center gap-2 rounded-lg bg-[#d73216] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#b82412]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Nueva publicación
          </Link>
        </div>

        {posts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] py-16 text-center">
            <p className="text-white/50">Aún no hay publicaciones.</p>
            <Link href="/admin/blog/nuevo" className="mt-3 inline-block text-sm font-bold text-[#d73216] hover:underline">
              Crear la primera →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <div
                key={post.id}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.02] px-5 py-4 transition hover:border-white/20"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#d73216]/10 text-xs font-bold text-[#d73216]">
                  {post.publicado ? '✓' : 'B'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">{post.titulo}</p>
                  <p className="text-xs text-white/40">
                    {format(new Date(post.created_at), "d MMM yyyy", { locale: es })} · {post.publicado ? 'Publicado' : 'Borrador'}
                    {post.categoria ? ` · ${post.categoria.nombre}` : ''}
                    {post.autor ? ` · Por ${post.autor.nombre}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-center rounded-xl border border-[#d73216]/20 bg-[#d73216]/5 px-4 py-2">
                  <span className="text-2xl font-black tabular-nums text-[#d73216]">
                    {(post.vistas ?? 0).toLocaleString('es-MX')}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#d73216]/60">vistas</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => togglePublicado(post)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      post.publicado
                        ? 'border border-amber-500/20 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                        : 'bg-[#d73216] text-white hover:bg-[#b82412]'
                    }`}
                  >
                    {post.publicado ? 'Despublicar' : 'Publicar'}
                  </button>
                  <Link
                    href={`/publicaciones/${post.slug}`}
                    target="_blank"
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-white/60 transition hover:text-white"
                  >
                    Ver
                  </Link>
                  <Link
                    href={`/admin/blog/${post.id}`}
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-white/60 transition hover:text-white"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="rounded-lg border border-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/10"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
