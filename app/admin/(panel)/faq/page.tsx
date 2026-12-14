import FaqEditor from '@/components/admin/FaqEditor';
import { createClient } from '@/lib/supabase/server';
import { parseFaq } from '@/lib/faq';

export default async function AdminFaq() {
  const supabase = await createClient();
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'faq_items').maybeSingle();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">자주 묻는 질문 (FAQ)</h1>
      <p className="text-sm text-neutral-500 mb-6">
        사이트의 <a href="/faq" target="_blank" className="underline">FAQ 페이지</a>에 나오는 질문과 답이에요.
        {!data && <b className="text-amber-700"> 지금은 기본 예시 문구가 나오고 있어요. 실제 운영 방식에 맞게 고친 뒤 저장해 주세요.</b>}
      </p>
      <FaqEditor initial={parseFaq(data?.value)} />
    </div>
  );
}
