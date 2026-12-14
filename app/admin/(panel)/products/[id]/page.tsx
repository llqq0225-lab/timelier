import { notFound } from 'next/navigation';
import Link from 'next/link';
import ProductForm from '@/components/admin/ProductForm';
import { createClient } from '@/lib/supabase/server';
import type { BrandCollection, Brand, Product, Shipping } from '@/lib/types';

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: product }, { data: brands }, { data: cols }, { data: records }] = await Promise.all([
    supabase.from('products').select('*, product_images(id, url, sort_order)').eq('id', Number(id)).maybeSingle(),
    supabase.from('brands').select('*').order('sort_order'),
    supabase.from('brand_collections').select('*'),
    supabase.from('shipping_videos').select('id, title, thumbnail_url, shipped_at, video_url').eq('product_id', Number(id)).order('shipped_at', { ascending: false }),
  ]);
  const linked = (records ?? []) as Pick<Shipping, 'id' | 'title' | 'thumbnail_url' | 'shipped_at' | 'video_url'>[];
  const collections = [...new Set(((cols ?? []) as BrandCollection[]).map((c) => c.collection))].sort();
  if (!product) notFound();

  return (
    <div>
      <div className="flex items-center justify-between mb-6 max-w-3xl">
        <h1 className="text-2xl font-bold">상품 수정</h1>
        <Link href={`/product/${id}`} target="_blank" className="text-sm underline">사이트에서 보기 ↗</Link>
      </div>
      <ProductForm product={product as Product} brands={(brands ?? []) as Brand[]} collections={collections} />

      {/* 이 상품의 검수 기록 (출고 게시물) */}
      <section className="mt-8 max-w-3xl bg-white border border-line p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold">이 상품의 검수 기록 {linked.length}건</h2>
            <p className="text-xs text-neutral-500">여기 연결된 기록은 상품 페이지 가격 아래 ‘이 시계의 검수 기록’과 검수 줄에 나와요.</p>
          </div>
          <Link href={`/admin/shipping/new?product=${id}`} className="btn">+ 검수 기록 추가</Link>
        </div>
        {linked.length === 0 ? (
          <p className="text-sm text-neutral-400">아직 연결된 기록이 없어요. 위 버튼을 누르면 이 상품이 미리 선택된 채로 등록 화면이 열려요.</p>
        ) : (
          <ul className="divide-y divide-line border border-line">
            {linked.map((r) => (
              <li key={r.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                <span className="block h-12 w-10 shrink-0 overflow-hidden bg-neutral-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.thumbnail_url && <img src={r.thumbnail_url} alt="" className="h-full w-full object-cover" />}
                </span>
                <span className="min-w-0 flex-1 truncate">{r.title || '(제목 없음)'}</span>
                <span className="shrink-0 text-xs text-neutral-400">{r.shipped_at}{r.video_url ? ' · 영상' : ''}</span>
                <Link href={`/admin/shipping/${r.id}`} className="btn-line !px-2 !py-1 text-xs">수정</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
