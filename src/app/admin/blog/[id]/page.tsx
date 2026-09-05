'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import PublicacionForm from '@/components/blog/PublicacionForm';
import { blogPostsApi } from '@/lib/blog-api';

export default function EditarPublicacionPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('blog_token');
    if (!token) {
      router.push('/admin/blog');
      return;
    }

    blogPostsApi
      .getOne(id)
      .then((res) => {
        setPost(res.data);
      })
      .catch(() => {
        alert('Publicación no encontrada');
        router.push('/admin/blog');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#16171e]">
        <div className="text-white/60">Cargando publicación...</div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <main className="min-h-screen bg-[#16171e]">
      <nav className="border-b border-white/5 bg-[#15161d]/80 px-6 py-4 backdrop-blur-sm lg:px-12">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/estratobcl.svg" alt="ESTRATO" width={120} height={50} className="h-8 w-auto" />
          </Link>
          <Link
            href="/admin/blog"
            className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-white/70 transition hover:text-white"
          >
            ← Volver al panel
          </Link>
        </div>
      </nav>

      <PublicacionForm
        initialData={{
          id: post.id,
          titulo: post.titulo,
          subtitulo: post.subtitulo || '',
          contenido: post.contenido,
          imagen_portada: post.imagen_portada,
          publicado: post.publicado,
          slug: post.slug,
          categoria_id: post.categoria?.id || '',
          autor_id: post.autor?.id || '',
        }}
      />
    </main>
  );
}
