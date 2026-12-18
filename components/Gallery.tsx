'use client';

import { useEffect, useRef, useState } from 'react';
import { thumb } from '@/lib/img';

/** 손가락으로 넘기는 사진 줄 */
function Slider({
  images,
  alt,
  index,
  onIndex,
  onOpen,
  full,
}: {
  images: string[];
  alt: string;
  index: number;
  onIndex: (i: number) => void;
  onOpen?: () => void;
  full?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // 바깥에서 번호가 바뀌면 그 사진으로 이동 (전체화면은 처음엔 바로 점프)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const target = index * el.clientWidth;
    if (Math.abs(el.scrollLeft - target) > 4) {
      el.scrollTo({ left: target, behavior: full && first.current ? 'instant' : 'smooth' });
    }
    first.current = false;
  }, [index, full]);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) onIndex(i);
  };

  const go = (d: number) => onIndex(Math.min(images.length - 1, Math.max(0, index + d)));
  const arrow =
    // 마우스가 있는 기기(PC)에서만 보이는 화살표. 휴대폰은 손가락으로 넘김
    'hidden [@media(hover:hover)]:flex absolute top-[42%] -translate-y-1/2 h-12 w-10 items-center justify-center text-white/70 transition hover:text-white active:scale-90 disabled:!opacity-0 disabled:pointer-events-none';

  return (
    <div className={`relative group ${full ? 'h-full' : 'h-full'}`}>
      <div ref={ref} onScroll={onScroll} className="flex h-full overflow-x-auto no-scrollbar snap-x snap-mandatory">
        {images.map((src, i) => (
          <div key={src + i} className="w-full h-full shrink-0 snap-center flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`${alt} ${i + 1}`}
              loading={i < 2 || Math.abs(i - index) < 2 ? 'eager' : 'lazy'}
              draggable={false}
              onClick={onOpen}
              className={full ? 'max-h-full max-w-full object-contain select-none' : 'h-full w-full object-cover cursor-zoom-in select-none'}
            />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <>
          <button type="button" aria-label="이전 사진" onClick={() => go(-1)} disabled={index === 0} className={`${arrow} left-2`}>
            <svg width="14" height="26" viewBox="0 0 14 26" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M12 1L2 13l10 12" /></svg>
          </button>
          <button type="button" aria-label="다음 사진" onClick={() => go(1)} disabled={index === images.length - 1} className={`${arrow} right-2`}>
            <svg width="14" height="26" viewBox="0 0 14 26" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M2 1l10 12L2 25" /></svg>
          </button>
        </>
      )}
    </div>
  );
}

/** 검은 화면 전체보기 */
export function Lightbox({
  images,
  start = 0,
  alt = '',
  captions,
  hideCount = false,
  onClose,
}: {
  images: string[];
  start?: number;
  alt?: string;
  captions?: (string | null)[];
  hideCount?: boolean;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(start);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(images.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1));
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, images.length]);

  return (
    <div className="fixed inset-0 z-[80] bg-black" role="dialog" aria-modal="true">
      <Slider images={images} alt={alt} index={idx} onIndex={setIdx} full />
      {!hideCount && (
        <span className="absolute left-1/2 -translate-x-1/2 top-5 rounded-full bg-white/15 px-3 py-1 text-xs text-white">
          {idx + 1} / {images.length}
        </span>
      )}
      {captions?.[idx] && (
        <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-10 text-center text-sm text-white">
          {captions[idx]}
        </p>
      )}
      <button type="button" onClick={onClose} aria-label="닫기" className="absolute right-4 top-3 h-11 w-11 rounded-full bg-white/15 text-2xl text-white active:scale-90">
        ×
      </button>
    </div>
  );
}

/**
 * 상품 사진: 세로로 긴 사진을 손가락으로 넘겨보고, 아래쪽 검은 그라데이션 위에 브랜드 · 상품명
 * 사진을 누르면 전체 화면, 아래 얇은 줄로 지금 몇 번째 사진인지 표시
 */
export default function Gallery({
  images,
  alt,
  brand,
  brandHref,
  title,
  sold = false,
}: {
  images: string[];
  alt: string;
  brand?: string | null;
  brandHref?: string;
  title?: string;
  sold?: boolean;
}) {
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);

  const caption = title && (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-6 pb-7 pt-28">
      <div className="flex items-center gap-3">
        {brand &&
          (brandHref ? (
            <a href={brandHref} className="pointer-events-auto font-display text-[10px] font-medium uppercase tracking-[0.38em] text-accent hover:opacity-75">
              {brand}
            </a>
          ) : (
            <span className="font-display text-[10px] font-medium uppercase tracking-[0.38em] text-accent">{brand}</span>
          ))}
        {sold && <span className="border border-white/60 px-2 py-[3px] font-display text-[8.5px] font-medium uppercase tracking-[0.35em] text-white/85">Sold</span>}
      </div>
      <h1 className="mt-3 text-[21px] font-light leading-[1.4] tracking-[-0.01em] text-white [text-shadow:0_1px_18px_rgba(0,0,0,0.45)]">{title}</h1>

      {/* 지금 몇 번째 사진인지: 얇은 줄 + 숫자 */}
      {images.length > 1 && (
        <div className="mt-5 flex items-center gap-4">
          <div className="flex flex-1 gap-1">
            {images.slice(0, 12).map((_, i) => (
              <span key={i} className={`h-px flex-1 transition-colors duration-300 ${i === Math.min(idx, 11) ? 'bg-white' : 'bg-white/25'}`} />
            ))}
          </div>
          <span className="shrink-0 font-serif text-[13px] italic text-white/70">
            {String(idx + 1).padStart(2, '0')} <span className="text-white/35">/ {String(images.length).padStart(2, '0')}</span>
          </span>
        </div>
      )}
    </div>
  );

  if (images.length === 0) {
    return (
      <div className="relative flex aspect-[4/5] items-center justify-center bg-panel text-fg/40">
        No image
        {caption}
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-panel">
      <Slider images={images} alt={alt} index={idx} onIndex={setIdx} onOpen={() => setOpen(true)} />
      {caption}
      {open && <Lightbox images={images} start={idx} alt={alt} onClose={() => setOpen(false)} />}
    </div>
  );
}
