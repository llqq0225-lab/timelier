'use client';

import { useState } from 'react';
import FaqList from './FaqList';
import type { FaqItem } from '@/lib/faq';

/** 상품 상세 안에서 바로 펼쳐 읽는 자주 묻는 질문 (다른 화면으로 이동하지 않음) */
export default function ProductFaq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState(false);
  if (!items.length) return null;
  return (
    <div className="mt-5 border border-rule">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[12.5px] text-fg/70 transition-colors hover:text-fg"
      >
        <span>구매 · 배송 · 검수 · 보증, 자주 묻는 질문</span>
        <span className={`text-accent transition-transform duration-300 ${open ? 'rotate-45' : ''}`} aria-hidden="true">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M6 0v12M0 6h12" /></svg>
        </span>
      </button>
      <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="border-t border-rule px-4 pt-5 pb-2">
            <FaqList items={items} />
          </div>
        </div>
      </div>
    </div>
  );
}
