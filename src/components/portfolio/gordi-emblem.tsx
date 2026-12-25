"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const clothingShapes: Record<string, ReactNode> = {
  jacket: (
    <>
      <path d="M29 20 42 13h20l13 7 12 24-13 7-6-12v50H36V39l-6 12-13-7 12-24Z" fill="currentColor" />
      <path d="m42 13 10 16 10-16M52 29v60M42 48h-6M62 48h6" fill="none" stroke="white" strokeOpacity=".65" strokeWidth="2" />
      <circle cx="56" cy="42" r="1.5" fill="white" />
      <circle cx="56" cy="52" r="1.5" fill="white" />
      <circle cx="56" cy="62" r="1.5" fill="white" />
    </>
  ),
  cardigan: (
    <>
      <path d="M29 21 43 14h18l14 7 11 23-13 6-6-12v50H37V38l-6 12-13-6 11-23Z" fill="currentColor" />
      <path d="m43 14 9 15 9-15M52 29v59" fill="none" stroke="#9A7E68" strokeWidth="2" />
      {[40, 50, 60, 70].map((y) => <circle key={y} cx="56" cy={y} r="1.4" fill="#9A7E68" />)}
    </>
  ),
  shirt: (
    <>
      <path d="m26 24 18-11h16l18 11 10 19-13 7-8-12v51H37V38l-8 12-13-7 10-19Z" fill="currentColor" />
      <path d="m44 13 8 14 8-14 8 6-16 8-16-8 8-6ZM52 27v62" fill="none" stroke="white" strokeOpacity=".75" strokeWidth="2" />
      {[38, 49, 60, 71].map((y) => <circle key={y} cx="56" cy={y} r="1.2" fill="white" />)}
    </>
  ),
  knit: (
    <>
      <path d="m27 23 17-10h16l17 10 11 21-13 7-8-13v51H37V38l-8 13-13-7 11-21Z" fill="currentColor" />
      <path d="M37 38h30M37 48h30M37 58h30M37 68h30M37 78h30" fill="none" stroke="white" strokeOpacity=".65" strokeWidth="3" />
    </>
  ),
  pants: (
    <>
      <path d="M34 12h36l6 77H57l-5-52-5 52H28l6-77Z" fill="currentColor" />
      <path d="M52 14v23M35 24h34M41 13l3 10M63 13l-3 10" fill="none" stroke="white" strokeOpacity=".42" strokeWidth="2" />
      <circle cx="56" cy="18" r="1.5" fill="white" />
    </>
  ),
}


export function ClothingArtwork({ item, className = "" }: { item: Clothing; className?: string }) {
  return (
    <div className={`flex items-center justify-center overflow-hidden ${item.surface} ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 104 104" className={`h-full w-full drop-shadow-sm ${item.color}`}>
        {clothingShapes[item.artwork]}
      </svg>
    </div>
  );
}

const easeOut = [0.16, 1, 0.3, 1] as const;
const ASSETS = "/portfolio-studio/gordi";
// 서비스 장면(780×470)을 포트폴리오 자리 비율에 맞춰 다시 배치한 기준 크기
const SCENE_WIDTH = 400;
const SCENE_HEIGHT = 334;

type Clothing = { id: string; name: string; artwork: string; color: string; surface: string };
type TierRow = { tier: string; position: string; width: string; surface: string; label: string; items: Clothing[]; dropTarget?: boolean; delay: number };
type CursorProps = { label: string; color: string; labelColor: string; x: number[]; y: number[]; duration: number; delay?: number; draggedItem?: Clothing };

export const clothes: Record<string, Clothing> = {
  shirt: {
    id: "shirt",
    name: "블루 셔츠",
    artwork: "shirt",
    color: "text-sky-300",
    surface: "bg-sky-50",
  },
  pants: {
    id: "pants",
    name: "블랙 슬랙스",
    artwork: "pants",
    color: "text-slate-700",
    surface: "bg-slate-100",
  },
  knit: {
    id: "knit",
    name: "크림 니트",
    artwork: "knit",
    color: "text-amber-200",
    surface: "bg-amber-50",
  },
  jacket: {
    id: "jacket",
    name: "울 재킷",
    artwork: "jacket",
    color: "text-stone-500",
    surface: "bg-stone-100",
  },
  cardigan: {
    id: "cardigan",
    name: "그린 가디건",
    artwork: "cardigan",
    color: "text-emerald-300",
    surface: "bg-emerald-50",
  },
};

const tierRows: TierRow[] = [
  { tier: "S", position: "left-[14px] top-[12px]", width: "w-[262px]", surface: "bg-[#fff4f2]/90 border-[#edcbc8]", label: "bg-[#f2b8b5] text-[#743b39]", items: [clothes.shirt, clothes.pants], delay: 0.34 },
  { tier: "A", position: "left-[34px] top-[90px]", width: "w-[258px]", surface: "bg-[#fff7ed]/90 border-[#efd8bf]", label: "bg-[#f5cca4] text-[#744c2e]", items: [clothes.knit], dropTarget: true, delay: 0.42 },
  { tier: "B", position: "left-[6px] top-[168px]", width: "w-[256px]", surface: "bg-[#fffbea]/90 border-[#eee1ae]", label: "bg-[#f4e3a8] text-[#655927]", items: [clothes.jacket], delay: 0.5 },
  { tier: "C", position: "left-[28px] top-[246px]", width: "w-[244px]", surface: "bg-[#f2f8ef]/90 border-[#d6e5d2]", label: "bg-[#cde3c8] text-[#3f6143]", items: [], delay: 0.58 },
];

const fittingImages = [
  { src: `${ASSETS}/fitting-1.jpg`, alt: "블루 셔츠와 블랙 슬랙스 가상 피팅 결과" },
  { src: `${ASSETS}/fitting-2.jpg`, alt: "블랙 니트와 데님 팬츠 가상 피팅 결과" },
];

// 작은 자리에서도 알아볼 수 있게 이름 없이 의상 그림만 크게 보여 준다
function MiniClothing({ item }: { item: Clothing }) {
  return (
    <motion.div
      whileHover={{ y: -4, rotate: -1.5, scale: 1.04 }}
      transition={{ duration: 0.24, ease: easeOut }}
      title={item.name}
      className="h-[50px] w-[50px] shrink-0 overflow-hidden rounded-[14px] border border-white bg-white shadow-[0_8px_18px_rgba(31,35,32,0.12)]"
    >
      <ClothingArtwork item={item} className="h-full w-full" />
    </motion.div>
  );
}

function FloatingCursor({ label, color, labelColor, x, y, duration, delay = 0, draggedItem }: CursorProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={reduceMotion ? { opacity: 1, x: x[0], y: y[0] } : { opacity: 1, x, y }}
      transition={
        reduceMotion
          ? { duration: 0.2 }
          : {
              opacity: { delay, duration: 0.28 },
              x: { delay, duration, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" },
              y: { delay, duration, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" },
            }
      }
      className="pointer-events-none absolute left-0 top-0 z-50"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className={`block size-[26px] overflow-visible drop-shadow-[0_4px_5px_rgba(15,23,42,0.24)] ${color}`}>
        <path
          d="M2.35 2.72c-.32-1.04.77-1.88 1.7-1.3l15.5 9.55c.95.58.67 2.02-.43 2.2l-5.6.9a2 2 0 0 0-1.5 1.12l-2.4 5.1c-.47 1-1.93.9-2.26-.15L2.35 2.72Z"
          fill="currentColor"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`ml-4 -mt-0.5 block w-fit rounded-full px-2.5 py-[3px] text-[11px] font-bold leading-[1.3] text-white shadow-[0_5px_14px_rgba(15,23,42,0.2)] ring-2 ring-white/90 ${labelColor}`}>
        {label}
      </span>
      {draggedItem && (
        <div className="ml-4 mt-1.5 h-[52px] w-[52px] overflow-hidden rounded-[14px] border-2 border-white bg-white shadow-[0_12px_28px_rgba(15,23,42,0.22)]">
          <ClothingArtwork item={draggedItem} className="h-full w-full" />
        </div>
      )}
    </motion.div>
  );
}

function TierRibbon({ row }: { row: TierRow }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -24, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ delay: row.delay, duration: 0.62, ease: easeOut }}
      whileHover={{ x: 6, y: -2, rotate: 0.25 }}
      className={`absolute z-10 flex h-[66px] items-center overflow-hidden rounded-[20px] border backdrop-blur-md shadow-[0_12px_28px_rgba(31,35,32,0.1)] ${row.position} ${row.width} ${row.surface}`}
    >
      <div className={`flex h-full w-[50px] shrink-0 items-center justify-center text-[22px] font-black ${row.label}`}>
        {row.tier}
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2 px-2.5">
        {row.items.map((item) => (
          <MiniClothing key={item.id} item={item} />
        ))}
        {row.dropTarget && (
          <motion.div
            initial={{ opacity: 0, scale: 0.86 }}
            animate={{ opacity: [0.7, 1, 0.7], scale: [0.98, 1, 0.98] }}
            transition={{ delay: 0.9, duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-[50px] w-[58px] shrink-0 items-center justify-center rounded-[14px] border-2 border-dashed border-violet-300 bg-violet-50/[0.85] text-center text-[10px] font-bold leading-[1.25] text-violet-600"
          >
            여기에
            <br />
            놓기
          </motion.div>
        )}
        {row.items.length === 0 && (
          <div className="flex h-[46px] flex-1 items-center justify-center rounded-[14px] border border-dashed border-slate-300/70 text-[10px] font-medium text-slate-400">
            다음 의상 대기 중
          </div>
        )}
      </div>
    </motion.div>
  );
}

function FittingPolaroid() {
  const [fittingIndex, setFittingIndex] = useState(0);
  const nextIndex = fittingIndex === 0 ? 1 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 22, rotate: 5 }}
      animate={{ opacity: 1, y: 0, rotate: 3 }}
      transition={{ delay: 0.62, duration: 0.66, ease: easeOut }}
      whileHover={{ y: -6, rotate: 1 }}
      className="absolute right-[10px] top-[58px] z-30 h-[218px] w-[136px]"
    >
      <div className="absolute inset-0 translate-x-2 translate-y-2 rotate-6 overflow-hidden rounded-[20px] border-[5px] border-white bg-white shadow-[0_16px_36px_rgba(31,35,32,0.14)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={fittingImages[nextIndex].src} alt="" aria-hidden="true" className="h-full w-full object-cover object-center opacity-70" />
      </div>
      <button
        type="button"
        onClick={() => setFittingIndex(nextIndex)}
        className="absolute inset-0 cursor-pointer overflow-hidden rounded-[20px] border-[5px] border-white bg-white text-left shadow-[0_20px_46px_rgba(31,35,32,0.2)] transition-shadow hover:shadow-[0_26px_54px_rgba(31,35,32,0.24)]"
        aria-label="다른 가상 피팅 결과 보기"
      >
        <div className="relative h-[166px] overflow-hidden bg-[#f3f3f1]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={fittingImages[fittingIndex].src}
              src={fittingImages[fittingIndex].src}
              alt={fittingImages[fittingIndex].alt}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.38, ease: easeOut }}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </AnimatePresence>
        </div>
        <div className="flex h-[42px] items-center justify-between px-2.5">
          <strong className="block text-[11px] leading-none text-slate-800">AI 가상 피팅</strong>
          <span className="flex size-6 items-center justify-center rounded-full bg-slate-100 text-[12px] text-slate-500">↻</span>
        </div>
      </button>
    </motion.div>
  );
}

/** Gordi: 서비스 메인 화면의 티어 협업 장면. 구성은 같되 작은 자리에서 잘 보이도록 요소를 키워 다시 배치했다 */
export default function GordiEmblem() {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const element = wrap.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / SCENE_WIDTH));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrap} className="relative w-full" style={{ aspectRatio: `${SCENE_WIDTH} / ${SCENE_HEIGHT}` }}>
      {scale > 0 && (
        <div
          className="absolute left-0 top-0 text-left font-sans tracking-normal"
          style={{ width: SCENE_WIDTH, height: SCENE_HEIGHT, transform: `scale(${scale})`, transformOrigin: "0 0" }}
        >
          <div aria-hidden="true" className="absolute left-0 top-4 h-32 w-32 rounded-full bg-violet-200/45 blur-2xl" />
          <div aria-hidden="true" className="absolute right-2 top-6 h-36 w-36 rounded-full bg-emerald-200/45 blur-2xl" />
          <div aria-hidden="true" className="absolute bottom-0 left-[120px] h-24 w-44 rounded-full bg-orange-200/40 blur-2xl" />

          {tierRows.map((row) => (
            <TierRibbon key={row.tier} row={row} />
          ))}

          <FittingPolaroid />

          {/* 민지: 가디건을 A 티어의 빈자리로 끌어온다 */}
          <FloatingCursor label="민지" color="text-blue-600" labelColor="bg-blue-600" x={[96, 128, 158]} y={[2, 30, 62]} duration={5.4} delay={0.72} draggedItem={clothes.cardigan} />
          <FloatingCursor label="나" color="text-violet-600" labelColor="bg-violet-600" x={[196, 226, 208]} y={[30, 52, 22]} duration={4.6} delay={0.48} />
          <FloatingCursor label="유리" color="text-rose-500" labelColor="bg-rose-500" x={[182, 222, 196]} y={[204, 250, 190]} duration={4.9} delay={1.02} />
        </div>
      )}
    </div>
  );
}
