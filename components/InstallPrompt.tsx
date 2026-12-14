'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const ADDED_KEY = 'tl_install_added'; // [추가]를 눌렀으면 다시 안 띄움
const VIEWS_BEFORE_SHOW = 3; // 이번 방문에서 화면을 3번째 볼 때 띄움

/**
 * '홈 화면에 추가' 안내
 * - 안드로이드 크롬·삼성인터넷: [추가] 버튼 → 바로 설치창
 * - 아이폰 사파리: 공유(□↑) → 홈 화면에 추가 방법 안내
 * 들어오자마자 뜨지 않고, 사이트를 2~3번 눌러 둘러본 뒤 한 번 뜸 (방문할 때마다 최대 한 번)
 * 상품 상세 화면에서는 안 뜸 · 홈 화면에 추가했거나 앱으로 열었으면 안 뜸
 */
export default function InstallPrompt() {
  const path = usePathname();
  const onProduct = path.startsWith('/product/');
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [can, setCan] = useState(false); // 이 기기에서 띄울 수 있음
  const [show, setShow] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

    const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone;
    if (standalone) return;
    try {
      if (localStorage.getItem(ADDED_KEY)) return;
    } catch {
      return;
    }

    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(ua) && /Safari/i.test(ua) && !/CriOS|FxiOS|KAKAOTALK|NAVER|Instagram/i.test(ua);
    if (isIos) {
      setIos(true);
      setCan(true);
    }
    const onBip = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
      setCan(true);
    };
    window.addEventListener('beforeinstallprompt', onBip);
    return () => window.removeEventListener('beforeinstallprompt', onBip);
  }, []);

  // 화면을 옮겨 다닐 때마다 셈 (이번 방문 동안)
  const [views, setViews] = useState(0);
  useEffect(() => {
    try {
      const n = Number(sessionStorage.getItem('tl_views') || 0) + 1;
      sessionStorage.setItem('tl_views', String(n));
      setViews(n);
    } catch {}
  }, [path]);

  // 3번째 화면부터(상품 상세 제외) 한 번 띄움
  useEffect(() => {
    if (!can || onProduct || show || views < VIEWS_BEFORE_SHOW) return;
    try {
      if (sessionStorage.getItem('tl_install_seen')) return; // 이번 방문에 이미 보여줌
    } catch {
      return;
    }
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem('tl_install_seen', '1');
      } catch {}
      setShow(true);
    }, 1200);
    return () => clearTimeout(t);
  }, [views, can, onProduct, show]);

  const close = () => setShow(false);

  if (!show || onProduct || (!evt && !ios)) return null;

  return (
    <div className="app-fixed-xi fixed inset-x-3 bottom-[max(5rem,calc(env(safe-area-inset-bottom)+4.5rem))] z-[55] mx-auto max-w-sm animate-[fadeUp_.35s_ease-out] ">
      <div className="flex items-center gap-3 rounded-lg bg-paper p-3 shadow-[0_8px_30px_rgba(0,0,0,0.18)] ring-1 ring-black/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-md" />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold">TIMELIER 앱처럼 쓰기</p>
          {ios ? (
            <p className="mt-0.5 text-[11px] leading-snug text-fg/55">
              아래 <b className="text-fg">공유 버튼(□↑)</b> → <b className="text-fg">홈 화면에 추가</b>를 누르세요
            </p>
          ) : (
            <p className="mt-0.5 text-[11px] text-fg/55">홈 화면에 추가하고 바로 열어보세요</p>
          )}
        </div>
        {!ios && evt && (
          <button
            type="button"
            onClick={async () => {
              await evt.prompt();
              await evt.userChoice.catch(() => null);
              setEvt(null);
              try {
                localStorage.setItem(ADDED_KEY, '1'); // 추가했으면 다시 안 띄움
              } catch {}
              close();
            }}
            className="shrink-0 rounded-lg bg-accent px-3 py-2 text-[12px] font-semibold text-paper active:scale-95"
          >
            추가
          </button>
        )}
        <button type="button" onClick={close} aria-label="닫기" className="shrink-0 px-1 text-lg text-fg/40 active:scale-90">×</button>
      </div>
    </div>
  );
}
