import type { Metadata } from 'next';
import Link from 'next/link';
import FaqList from '@/components/FaqList';
import KakaoLink from '@/components/KakaoLink';
import { createPublicClient } from '@/lib/supabase/public';
import { getSettings, kakaoOf } from '@/lib/types';
import { hasKakao } from '@/lib/kakao';
import { parseFaq } from '@/lib/faq';

export const revalidate = 60;
export const metadata: Metadata = { title: 'FAQ', description: '구매 · 결제 · 배송 · 검수 · 보증, 자주 묻는 질문' };

export default async function FaqPage() {
  const settings = await getSettings(createPublicClient());
  const items = parseFaq(settings.faq_items).filter((i) => i.q.trim());
  const kakao = kakaoOf(settings);

  return (
    <div className="px-5 pt-14 pb-24">
      <div className="text-center">
        <p className="eyebrow">Client Care</p>
        <h1 className="display mt-4 text-[36px]">FAQ</h1>
        <p className="mt-3 text-[13px] text-fg/50">자주 묻는 질문을 모았어요</p>
      </div>

      <div className="mt-12">
        <FaqList items={items} />
      </div>

      <section className="mt-16 border border-rule px-6 py-10 text-center">
        <p className="font-serif text-[24px] font-light">Still have questions?</p>
        <p className="mt-2 text-[13px] text-fg/55">찾는 답이 없다면 컨시어지에게 편하게 물어보세요.</p>
        <div className="mt-7 flex flex-col items-center gap-3">
          {hasKakao(kakao) && (
            <KakaoLink urls={kakao} className="cta-solid w-full max-w-[18rem]">
              Private Consultation
            </KakaoLink>
          )}
          <Link href="/shipping" className="cta w-full max-w-[18rem]">Inspection Atelier</Link>
        </div>
      </section>
    </div>
  );
}
