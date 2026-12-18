/** 상담 버튼 모서리의 작은 불빛: 숨 쉬듯 은은하게 깜빡이고 주변으로 빛이 살짝 퍼짐 (상담 가능 표시)
 *  색은 globals.css 의 --live 한 곳에서 바꿈 */
export default function LiveDot({ className = '' }: { className?: string }) {
  return <span className={`live-dot ${className}`} aria-hidden="true" />;
}

/** 버튼(네모칸) 오른쪽 위 모서리에 붙이는 불빛 — 버튼에 relative 가 있어야 함 */
export function LiveCorner() {
  return <LiveDot className="!absolute right-[7px] top-[7px] !h-[5px] !w-[5px]" />;
}
