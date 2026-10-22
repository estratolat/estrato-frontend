import HomeClient from '@/components/landing/home-client';
import type { PublicacionCard } from '@/components/blog/PublicacionesExplorer';
import { getPublicaciones, toCard } from '@/lib/blog-public';

// El index se genera estático y se regenera cada hora: las 4 entradas del blog
// rotan con cada regeneración sin golpear el backend en cada visita.
export const revalidate = 86400; // 24h — antes 3600, consumía escrituras ISR

export default async function Page() {
  const publicaciones = await getPublicaciones();
  const cards: PublicacionCard[] = publicaciones.map(toCard);

  // Barajado Fisher-Yates en servidor → 4 entradas aleatorias del blog
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return <HomeClient publicaciones={cards.slice(0, 4)} />;
}