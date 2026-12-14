'use client';

import { useState, useTransition } from 'react';
import { saveFaq } from '@/app/admin/actions';
import { DEFAULT_FAQ, FAQ_CATS, type FaqItem } from '@/lib/faq';

/** 관리자 > 자주 묻는 질문 편집 */
export default function FaqEditor({ initial }: { initial: FaqItem[] }) {
  const [items, setItems] = useState<FaqItem[]>(initial);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState('');
  const cats = [...new Set([...FAQ_CATS, ...items.map((i) => i.cat).filter(Boolean)])];

  const update = (i: number, patch: Partial<FaqItem>) => setItems((xs) => xs.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: -1 | 1) =>
    setItems((xs) => {
      const j = i + d;
      if (j < 0 || j >= xs.length) return xs;
      const n = [...xs];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  function save() {
    setMsg('');
    start(async () => {
      await saveFaq(JSON.stringify(items.filter((x) => x.q.trim())));
      setMsg('저장했어요. 사이트에 1분 안에 반영돼요.');
    });
  }

  return (
    <div className="max-w-3xl space-y-4">
      <div className="rounded border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed">
        답변 꾸미기: <code className="bg-white px-1">"문구"</code> = <b>굵게</b> (따옴표는 안 보여요),{' '}
        <code className="bg-white px-1">((문구))</code> = <small>작게</small>. 빈 줄을 넣으면 문단이 나뉘어요.
        <br />
        분류는 사이트 FAQ 맨 위 버튼으로 나와요. 같은 분류끼리 모아두면 보기 좋아요.
      </div>

      <datalist id="faq-cats">
        {cats.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      {items.map((it, i) => (
        <section key={i} className="space-y-3 border border-line bg-white p-5">
          <div className="flex items-center gap-2">
            <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs text-neutral-500">{i + 1}</span>
            <input className="input !w-44" list="faq-cats" placeholder="분류 (예: 배송)" value={it.cat} onChange={(e) => update(i, { cat: e.target.value })} />
            <div className="ml-auto flex gap-1">
              <button type="button" className="btn-line !px-2 !py-1 text-xs" onClick={() => move(i, -1)} disabled={i === 0}>▲</button>
              <button type="button" className="btn-line !px-2 !py-1 text-xs" onClick={() => move(i, 1)} disabled={i === items.length - 1}>▼</button>
              <button type="button" className="btn-line !px-2 !py-1 text-xs text-red-600" onClick={() => confirm('이 질문을 지울까요?') && setItems((xs) => xs.filter((_, k) => k !== i))}>
                삭제
              </button>
            </div>
          </div>
          <div>
            <label className="label">질문</label>
            <input className="input" value={it.q} onChange={(e) => update(i, { q: e.target.value })} placeholder="예: 배송은 얼마나 걸리나요?" />
          </div>
          <div>
            <label className="label">답변</label>
            <textarea className="input leading-relaxed" rows={4} value={it.a} onChange={(e) => update(i, { a: e.target.value })} />
          </div>
        </section>
      ))}

      <div className="flex flex-wrap items-center gap-2 border border-dashed border-line bg-white p-4">
        <button type="button" className="btn-line" onClick={() => setItems((xs) => [...xs, { cat: xs[xs.length - 1]?.cat ?? '', q: '', a: '' }])}>
          + 질문 추가
        </button>
        <button type="button" className="ml-auto text-xs text-neutral-400 underline" onClick={() => confirm('기본 예시 문구로 되돌릴까요? 지금 편집한 내용은 사라져요.') && setItems(DEFAULT_FAQ)}>
          기본 예시로 되돌리기
        </button>
      </div>

      <div className="sticky bottom-4 flex items-center gap-3">
        <button type="button" className="btn shadow-lg" onClick={save} disabled={pending}>{pending ? '저장 중…' : '저장하기'}</button>
        <a href="/faq" target="_blank" className="btn-line bg-white">사이트에서 보기 ↗</a>
        {msg && <span className="text-sm text-green-700">{msg}</span>}
      </div>
    </div>
  );
}
