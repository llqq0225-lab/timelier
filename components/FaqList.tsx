'use client';

import { useState } from 'react';
import Rich from './about/Rich';
import type { FaqItem } from '@/lib/faq';

/** 자주 묻는 질문: 위 분류 버튼 + 누르면 펼쳐지는 답변 */
export default function FaqList({ items }: { items: FaqItem[] }) {
  const cats = [...new Set(items.map((i) => i.cat).filter(Boolean))];
  const [cat, setCat] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const shown = items.map((it, i) => ({ it, i })).filter(({ it }) => !cat || it.cat === cat);

  return (
    <div>
      {cats.length > 1 && (
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {['', ...cats].map((c) => (
            <button
              key={c || 'all'}
              type="button"
              onClick={() => {
                setCat(c);
                setOpen(null);
              }}
              className={`shrink-0 border px-4 py-2 text-[12px] transition-colors ${
                cat === c ? 'border-accent bg-accent text-paper' : 'border-rule text-fg/65 hover:border-accent/50'
              }`}
            >
              {c || '전체'}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-8 border-t border-rule">
        {shown.map(({ it, i }) => {
          const on = open === i;
          return (
            <li key={i} className="border-b border-rule">
              <button
                type="button"
                onClick={() => setOpen(on ? null : i)}
                aria-expanded={on}
                className="flex w-full items-start gap-4 py-5 text-left"
              >
                <span className="mt-[3px] shrink-0 font-serif text-[15px] italic text-accent">Q</span>
                <span className="min-w-0 flex-1 text-[14.5px] leading-[1.6] text-fg/90">
                  {cat === '' && it.cat && <span className="mb-1 block text-[10.5px] tracking-[0.08em] text-fg/40">{it.cat}</span>}
                  <Rich text={it.q} />
                </span>
                <span className={`mt-1.5 shrink-0 text-fg/45 transition-transform duration-300 ${on ? 'rotate-45' : ''}`} aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M6 0v12M0 6h12" /></svg>
                </span>
              </button>
              <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  <div className="flex gap-4 pb-6">
                    <span className="shrink-0 font-serif text-[15px] italic text-fg/35">A</span>
                    <div className="min-w-0 flex-1 space-y-3 text-[13.5px] leading-[1.9] text-fg/70">
                      {it.a
                        .split(/\n{2,}/)
                        .filter((p) => p.trim())
                        .map((p, k) => (
                          <p key={k} className="whitespace-pre-line">
                            <Rich text={p.trim()} />
                          </p>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
