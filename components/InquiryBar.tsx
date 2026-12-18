'use client';

import { useEffect, useState } from 'react';
import { thumb as thumbUrl } from '@/lib/img';
import KakaoLink from './KakaoLink';
import { LiveCorner } from './LiveDot';
import { toast } from './Toaster';
import type { KakaoUrls } from '@/lib/kakao';

/**
 * 상품 상세 화면 아래에 붙어 있는 상담 바: [사진] 상품명 · 가격  [상담하기]
 * - 첫 상담 버튼을 지나 조금 내리면 아래에서 올라옴 (맨 아래 정보 영역에서는 잠깐 숨김)
 * - 누르면 상품명과 주소를 복사하고 카카오톡 상담을 엶
 * - PC에서 캡처 키(PrtSc, 맥 Shift+Cmd+3/4/5)를 누르면 "캡처한 상품, 바로 문의해 보세요"로 바뀜
 */
export default function InquiryBar({
  urls,
  name,
  thumb,
  price,
  sold = false,
}: {
  urls: KakaoUrls;
  name: string;
  thumb: string | null;
  price: number | null;
  sold?: boolean;
}) {
  const [past, setPast] = useState(false);
  const [atFooter, setAtFooter] = useState(false);
  const [captured, setCaptured] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.55);
    const onKey = (e: KeyboardEvent) => {
      const mac = e.metaKey && e.shiftKey && ['3', '4', '5'].includes(e.key);
      if (e.key === 'PrintScreen' || mac) {
        setCaptured(true);
        setPast(true);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keyup', onKey);

    // 맨 아래(회사 정보)가 보이면 가리지 않게 숨김
    const footer = document.querySelector('footer');
    const io = footer ? new IntersectionObserver(([en]) => setAtFooter(en.isIntersecting), { rootMargin: '0px 0px -40px 0px' }) : null;
    if (footer && io) io.observe(footer);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keyup', onKey);
      io?.disconnect();
    };
  }, []);

  const visible = past && !atFooter;
  const sub = sold ? 'Sold' : price ? `₩ ${price.toLocaleString()}` : 'Price upon request';

  return (
    <div
      className={`app-fixed-x fixed inset-x-0 bottom-0 z-40 transition-transform duration-300 ease-out ${visible ? 'translate-y-0' : 'translate-y-full'}`}
      aria-hidden={!visible}
    >
      <div className="flex items-center gap-3 border-t border-rule bg-abyss/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-12px_30px_rgba(0,0,0,0.35)] backdrop-blur">
        <span className="relative h-11 w-11 shrink-0 overflow-hidden bg-panel">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {thumb && <img src={thumbUrl(thumb)} alt="" className={`h-full w-full object-cover ${sold ? 'brightness-50' : ''}`} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] text-fg/90">{captured ? '캡처한 상품, 바로 문의해 보세요' : name}</p>
          <p className={`mt-0.5 truncate font-serif text-[13px] italic ${sold ? 'text-fg/50' : 'text-accent'}`}>{sub}</p>
        </div>
        <KakaoLink
          urls={urls}
          tabIndex={visible ? 0 : -1}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(`[상품 문의] ${name}\n${location.href}`);
              toast('상품명이 복사됐어요. 카톡창에 붙여넣기 해주세요');
            } catch {}
          }}
          className="relative flex shrink-0 items-center bg-accent px-5 py-3 text-[13px] font-medium text-paper transition-transform active:scale-95"
        >
          <LiveCorner />
          {sold ? '비슷한 시계 상담' : '상담하기'}
        </KakaoLink>
      </div>
    </div>
  );
}
