import React, { useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { BOOK_SECTIONS } from '../data/bookSections';

export type ViewMode = 'single' | 'spread';

interface PaperSheetStageProps {
  currentSpreadPages: number[];
  direction: number;
  viewMode: ViewMode;
  zoom: number;
  aspectRatio: number;
  numPages: number;
  pageImages: Record<number, string>;
  isLoadingDoc: boolean;
  docError: string | null;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  darkPaperTint: boolean;
}

interface SinglePaperLeafProps {
  pageNum: number;
  imageUrl?: string;
  aspectRatio: number;
  side?: 'left' | 'right' | 'center';
  darkPaperTint: boolean;
}

function SinglePaperLeaf({
  pageNum,
  imageUrl,
  aspectRatio,
  side = 'center',
  darkPaperTint,
}: SinglePaperLeafProps) {
  const meta = BOOK_SECTIONS[pageNum - 1];

  const cornerClass =
    side === 'left'
      ? 'rounded-l-[4px] rounded-r-[1px]'
      : side === 'right'
        ? 'rounded-r-[4px] rounded-l-[1px]'
        : 'rounded-[4px]';

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#FDFBF7] border border-[#DDD5C7] dark:border-[#3A342D] ${cornerClass} select-none`}
      style={{ aspectRatio: `${aspectRatio}` }}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={meta ? `${meta.title} (Lembar ${pageNum})` : `Lembar ${pageNum}`}
          referrerPolicy="no-referrer"
          draggable={false}
          className={`w-full h-full object-contain transition-[filter] duration-200 ${
            darkPaperTint ? 'brightness-[0.90] sepia-[0.14] contrast-[1.03]' : ''
          }`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-[#FAF7F0] text-[#78716C] p-6">
          <Loader2 className="w-6 h-6 animate-spin text-[#1E3A8A]" />
          <span className="text-xs tracking-wide font-mono-num">
            Menyiapkan Lembar {String(pageNum).padStart(2, '0')}...
          </span>
        </div>
      )}

      {/* Subtle paper grain overlay */}
      <div className="pointer-events-none absolute inset-0 paper-grain opacity-50 mix-blend-multiply dark:mix-blend-soft-light" />

      {/* Inner book gutter / spine shadow when in spread mode */}
      {side === 'left' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/14 via-black/4 to-transparent"
        />
      )}
      {side === 'right' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/14 via-black/4 to-transparent"
        />
      )}

      {/* Delicate edge highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/50 dark:ring-white/10"
      />
    </div>
  );
}

interface CornerCurlProps {
  position: 'bottom-left' | 'bottom-right';
  size: number;
  peekImageUrl?: string;
  darkPaperTint: boolean;
  onClick: () => void;
  ariaLabel: string;
}

function CornerCurl({
  position,
  size,
  peekImageUrl,
  darkPaperTint,
  onClick,
  ariaLabel,
}: CornerCurlProps) {
  const isRight = position === 'bottom-right';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      style={{ width: `${Math.max(size + 18, 56)}px`, height: `${Math.max(size + 18, 56)}px` }}
      className={`group/corner absolute bottom-0 ${
        isRight ? 'right-0' : 'left-0'
      } z-30 cursor-pointer focus-visible:outline-none`}
    >
      {/* Visual Curl Box anchored to exact corner */}
      <div
        style={{ width: `${size}px`, height: `${size}px` }}
        className={`absolute bottom-0 ${
          isRight ? 'right-0' : 'left-0'
        } transition-all duration-200 ease-out pointer-events-none`}
      >
        {/* Revealed Next/Prev Page Corner Underneath */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#F7F3EA] dark:bg-[#2A2520]"
          style={{
            clipPath: isRight
              ? 'polygon(100% 0, 100% 100%, 0 100%)'
              : 'polygon(0 0, 100% 100%, 0 100%)',
          }}
        >
          {peekImageUrl && (
            <img
              src={peekImageUrl}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              draggable={false}
              className={`w-full h-full object-cover ${
                isRight ? 'object-right-bottom' : 'object-left-bottom'
              } opacity-90 ${darkPaperTint ? 'brightness-[0.90] sepia-[0.14]' : ''}`}
            />
          )}
          {/* Inner crease shadow cast onto revealed corner */}
          <div
            className="absolute inset-0"
            style={{
              background: isRight
                ? 'linear-gradient(135deg, rgba(28,25,23,0.28) 0%, rgba(28,25,23,0.06) 45%, transparent 72%)'
                : 'linear-gradient(225deg, rgba(28,25,23,0.28) 0%, rgba(28,25,23,0.06) 45%, transparent 72%)',
            }}
          />
        </div>

        {/* Curled Paper Underside Flap */}
        <div
          className="absolute inset-0"
          style={{
            filter: isRight
              ? 'drop-shadow(-3px 3px 5px rgba(28,25,23,0.24))'
              : 'drop-shadow(3px 3px 5px rgba(28,25,23,0.24))',
          }}
        >
          <div
            className="w-full h-full"
            style={{
              clipPath: isRight
                ? 'polygon(0 100%, 100% 0, 0 0)'
                : 'polygon(100% 100%, 100% 0, 0 0)',
              borderTopLeftRadius: isRight ? '4px' : '0px',
              borderTopRightRadius: isRight ? '0px' : '4px',
              background: isRight
                ? darkPaperTint
                  ? 'linear-gradient(135deg, #CFC7B8 0%, #EFE9DC 42%, #D7CEBE 85%, #B8AE9C 100%)'
                  : 'linear-gradient(135deg, #E2DACB 0%, #FDFBF7 45%, #EFE8D9 85%, #D3C9B6 100%)'
                : darkPaperTint
                  ? 'linear-gradient(225deg, #CFC7B8 0%, #EFE9DC 42%, #D7CEBE 85%, #B8AE9C 100%)'
                  : 'linear-gradient(225deg, #E2DACB 0%, #FDFBF7 45%, #EFE8D9 85%, #D3C9B6 100%)',
            }}
          />
        </div>
      </div>
    </button>
  );
}

interface ActiveTurnState {
  fromPages: number[];
  toPages: number[];
  direction: number;
  mode: ViewMode;
}

export function PaperSheetStage({
  currentSpreadPages,
  direction,
  viewMode,
  zoom,
  aspectRatio,
  numPages,
  pageImages,
  isLoadingDoc,
  docError,
  canPrev,
  canNext,
  onPrev,
  onNext,
  darkPaperTint,
}: PaperSheetStageProps) {
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const dragModeRef = useRef<'none' | 'next' | 'prev'>('none');
  const prevSpreadRef = useRef<number[]>(currentSpreadPages);
  const prevViewModeRef = useRef<ViewMode>(viewMode);
  const skipNextAutoCurlRef = useRef<boolean>(false);
  const justDraggedRef = useRef<boolean>(false);

  const [activeTurn, setActiveTurn] = useState<ActiveTurnState | null>(null);
  const [cornerHover, setCornerHover] = useState<'none' | 'left' | 'right'>('none');
  const [stageHover, setStageHover] = useState<boolean>(false);

  const curlProgress = useMotionValue(0);

  // Motion transforms for Single-Sheet 3D Page Curl
  const singleFwdRotateY = useTransform(curlProgress, [0, 0.55, 1], [0, -78, -132]);
  const singleFwdTranslateX = useTransform(curlProgress, [0, 0.5, 1], ['0%', '-6%', '-22%']);
  const singleFwdSkewY = useTransform(curlProgress, [0, 0.45, 1], [0, -3.5, 0]);
  const singleFwdOpacity = useTransform(curlProgress, [0, 0.72, 0.94, 1], [1, 1, 0.35, 0]);
  const singleFwdHighlightOpacity = useTransform(curlProgress, [0, 0.35, 0.7, 1], [0, 0.9, 0.45, 0]);
  const singleFwdHighlightX = useTransform(curlProgress, [0, 1], ['75%', '-25%']);

  const singleBwdRotateY = useTransform(curlProgress, [0, 0.45, 1], [-132, -74, 0]);
  const singleBwdTranslateX = useTransform(curlProgress, [0, 0.5, 1], ['-22%', '-6%', '0%']);
  const singleBwdSkewY = useTransform(curlProgress, [0, 0.5, 1], [0, -3.2, 0]);
  const singleBwdOpacity = useTransform(curlProgress, [0, 0.08, 0.3, 1], [0, 0.45, 1, 1]);
  const singleBwdHighlightX = useTransform(curlProgress, [0, 1], ['-25%', '75%']);

  // Dynamic cast shadow across the revealed sheet underneath during single curl
  const castShadowOpacity = useTransform(curlProgress, [0, 0.35, 0.75, 1], [0, 0.36, 0.16, 0]);
  const castShadowSweepX = useTransform(curlProgress, [0, 1], ['65%', '-50%']);

  // Motion transforms for 2-Page Spread Double-Sided Spine Curl
  const spreadFwdRotateY = useTransform(curlProgress, [0, 1], [0, -180]);
  const spreadBwdRotateY = useTransform(curlProgress, [0, 1], [0, 180]);
  const spreadFlipShadeOpacity = useTransform(curlProgress, [0, 0.5, 1], [0, 0.28, 0]);
  const spreadUnderShadowFwd = useTransform(curlProgress, [0, 0.5, 0.55, 1], [0.32, 0.26, 0.08, 0]);
  const spreadUnderShadowBwd = useTransform(curlProgress, [0, 0.45, 0.5, 1], [0, 0.08, 0.26, 0.32]);

  // Trigger automated page curl when currentSpreadPages changes from button/keyboard/TOC
  useEffect(() => {
    const prevPages = prevSpreadRef.current;
    const prevMode = prevViewModeRef.current;
    const pagesChanged =
      prevPages.length !== currentSpreadPages.length ||
      prevPages.some((p, i) => p !== currentSpreadPages[i]);

    prevSpreadRef.current = currentSpreadPages;
    prevViewModeRef.current = viewMode;

    if (!pagesChanged || prevMode !== viewMode) {
      setActiveTurn(null);
      curlProgress.set(0);
      return;
    }

    if (skipNextAutoCurlRef.current) {
      skipNextAutoCurlRef.current = false;
      setActiveTurn(null);
      curlProgress.set(0);
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setActiveTurn(null);
      curlProgress.set(0);
      return;
    }

    setActiveTurn({
      fromPages: prevPages,
      toPages: currentSpreadPages,
      direction,
      mode: viewMode,
    });
    curlProgress.set(0);

    const controls = animate(curlProgress, 1, {
      duration: 0.52,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        setActiveTurn(null);
        curlProgress.set(0);
      },
    });

    return () => {
      controls.stop();
    };
  }, [currentSpreadPages, direction, viewMode, curlProgress]);

  const displayedPages = activeTurn ? activeTurn.toPages : currentSpreadPages;
  const isSpreadTwo =
    (activeTurn ? activeTurn.mode : viewMode) === 'spread' &&
    (activeTurn
      ? activeTurn.fromPages.length === 2 && activeTurn.toPages.length === 2
      : currentSpreadPages.length === 2);

  const firstPage = displayedPages[0] ?? 1;
  const lastPage = displayedPages[displayedPages.length - 1] ?? 1;

  // Stack depth beneath the sheets
  const remainingSheets = Math.max(0, numPages - lastPage);
  const stackDepth = useMemo(() => {
    if (remainingSheets >= 8) return 3;
    if (remainingSheets >= 3) return 2;
    if (remainingSheets >= 1) return 1;
    return 0;
  }, [remainingSheets]);

  // Interactive Drag-to-Curl Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom > 1.05 || activeTurn) return;
    // Let buttons handle direct clicks cleanly unless user drags
    pointerStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    dragModeRef.current = 'none';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current || zoom > 1.05 || !stageBoxRef.current) return;

    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;

    if (dragModeRef.current === 'none') {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        if (dx < 0 && canNext) {
          dragModeRef.current = 'next';
          const nextPages =
            viewMode === 'spread'
              ? lastPage + 1 === numPages
                ? [numPages]
                : [lastPage + 1, Math.min(numPages, lastPage + 2)]
              : [Math.min(numPages, lastPage + 1)];
          setActiveTurn({
            fromPages: currentSpreadPages,
            toPages: nextPages,
            direction: 1,
            mode: viewMode,
          });
        } else if (dx > 0 && canPrev) {
          dragModeRef.current = 'prev';
          const prevPages =
            viewMode === 'spread'
              ? firstPage <= 2
                ? [1]
                : [Math.max(1, firstPage - 2), firstPage - 1]
              : [Math.max(1, firstPage - 1)];
          setActiveTurn({
            fromPages: currentSpreadPages,
            toPages: prevPages,
            direction: -1,
            mode: viewMode,
          });
        }
      }
    }

    if (dragModeRef.current !== 'none') {
      const rect = stageBoxRef.current.getBoundingClientRect();
      const dragSpan = Math.max(rect.width * 0.65, 180);
      const rawProgress =
        dragModeRef.current === 'next'
          ? Math.max(0, Math.min(1, -dx / dragSpan))
          : Math.max(0, Math.min(1, dx / dragSpan));
      curlProgress.set(rawProgress);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    const dragMode = dragModeRef.current;
    pointerStartRef.current = null;
    dragModeRef.current = 'none';

    if (!start || dragMode === 'none') return;

    justDraggedRef.current = true;
    window.setTimeout(() => {
      justDraggedRef.current = false;
    }, 60);

    const currentProgress = curlProgress.get();
    const elapsed = Math.max(1, Date.now() - start.time);
    const dx = Math.abs(e.clientX - start.x);
    const velocity = dx / elapsed;

    const shouldCommit = currentProgress > 0.22 || (velocity > 0.45 && currentProgress > 0.08);

    if (shouldCommit) {
      animate(curlProgress, 1, {
        duration: Math.max(0.18, (1 - currentProgress) * 0.36),
        ease: [0.22, 1, 0.36, 1],
        onComplete: () => {
          skipNextAutoCurlRef.current = true;
          setActiveTurn(null);
          curlProgress.set(0);
          if (dragMode === 'next') {
            onNext();
          } else {
            onPrev();
          }
        },
      });
    } else {
      animate(curlProgress, 0, {
        duration: 0.22,
        ease: [0.16, 1, 0.3, 1],
        onComplete: () => {
          setActiveTurn(null);
        },
      });
    }
  };

  if (docError) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-[#FAF7F0] dark:bg-[#221F1C] border border-[#DED7CA] dark:border-[#3A342D] rounded-lg p-6 text-center space-y-2">
          <p className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
            Dokumen Tidak Dapat Dibuka
          </p>
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{docError}</p>
        </div>
      </div>
    );
  }

  if (isLoadingDoc) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 gap-4">
        <div className="w-12 h-12 rounded-full border border-[#D6CEBE] dark:border-[#3A342D] bg-[#FAF7F0] dark:bg-[#221F1C] flex items-center justify-center shadow-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#1E3A8A] dark:text-[#93C5FD]" />
        </div>
        <div className="text-center space-y-1">
          <p className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
            Membuka Lembaran Kitab Sholawat
          </p>
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">
            Menyiapkan halaman beresolusi tinggi...
          </p>
        </div>
      </div>
    );
  }

  const effectiveAspect =
    (activeTurn ? activeTurn.toPages.length === 2 : currentSpreadPages.length === 2)
      ? aspectRatio * 2
      : aspectRatio;

  const isDualSpreadStatic = currentSpreadPages.length === 2;
  const nextPeekPage = Math.min(numPages, lastPage + 1);
  const prevPeekPage = Math.max(1, firstPage - 1);

  const rightCurlSize = cornerHover === 'right' ? 58 : stageHover ? 26 : 16;
  const leftCurlSize = cornerHover === 'left' ? 58 : stageHover ? 26 : 16;

  return (
    <div
      className="relative flex-1 w-full overflow-auto flex px-3 sm:px-8 md:px-14 py-4 sm:py-6 touch-pan-y"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Left Floating Sheet Turn Button (Desktop) */}
      <button
        type="button"
        onClick={onPrev}
        disabled={!canPrev}
        aria-label="Lembar Sebelumnya"
        className="hidden sm:flex fixed left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 items-center justify-center rounded-full bg-[#FAF7F0]/90 dark:bg-[#25211D]/90 border border-[#D6CEBE] dark:border-[#3E3831] text-[#1C1917] dark:text-[#F5F2EB] shadow-sm backdrop-blur-sm transition-all duration-150 hover:bg-white dark:hover:bg-[#312B26] hover:scale-105 disabled:opacity-25 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* Right Floating Sheet Turn Button (Desktop) */}
      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        aria-label="Lembar Berikutnya"
        className="hidden sm:flex fixed right-3 md:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 items-center justify-center rounded-full bg-[#FAF7F0]/90 dark:bg-[#25211D]/90 border border-[#D6CEBE] dark:border-[#3E3831] text-[#1C1917] dark:text-[#F5F2EB] shadow-sm backdrop-blur-sm transition-all duration-150 hover:bg-white dark:hover:bg-[#312B26] hover:scale-105 disabled:opacity-25 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Center Perspective Stage */}
      <div
        ref={stageBoxRef}
        onMouseEnter={() => setStageHover(true)}
        onMouseLeave={() => {
          setStageHover(false);
          setCornerHover('none');
        }}
        className="relative m-auto flex items-center justify-center shrink-0 transition-[height] duration-200 ease-out"
        style={{
          perspective: '2200px',
          height:
            zoom === 1
              ? `min(calc(100dvh - 184px), calc(min(88vw, 1140px) / ${effectiveAspect}))`
              : `${Math.round(700 * zoom)}px`,
          aspectRatio: `${effectiveAspect}`,
        }}
      >
        {/* Physical Underlying Stacked Paper Edges */}
        {stackDepth >= 3 && (
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-[9px] translate-y-[9px] rounded-[4px] bg-[#EAE3D5] dark:bg-[#24201C] border border-[#D1C8B7] dark:border-[#342E28] shadow-sm"
          />
        )}
        {stackDepth >= 2 && (
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-[6px] translate-y-[6px] rounded-[4px] bg-[#F1ECE1] dark:bg-[#2A2520] border border-[#D5CCBC] dark:border-[#3A342D] shadow-sm"
          />
        )}
        {stackDepth >= 1 && (
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-[4px] bg-[#F7F3EA] dark:bg-[#302A24] border border-[#DAD2C3] dark:border-[#403A33] shadow-sm"
          />
        )}

        {/* Active Paper Sheet(s) Frame */}
        <div
          className="relative w-full h-full rounded-[4px] shadow-[0_18px_42px_-12px_rgba(28,25,23,0.28),0_4px_12px_rgba(28,25,23,0.12)] dark:shadow-[0_22px_50px_-10px_rgba(0,0,0,0.65)]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* SETTLED STATE (No Turn Active) */}
          {!activeTurn && (
            <div className="relative w-full h-full flex">
              {isDualSpreadStatic ? (
                <>
                  <div className="w-1/2 h-full">
                    <SinglePaperLeaf
                      pageNum={currentSpreadPages[0]}
                      imageUrl={pageImages[currentSpreadPages[0]]}
                      aspectRatio={aspectRatio}
                      side="left"
                      darkPaperTint={darkPaperTint}
                    />
                  </div>
                  <div className="w-1/2 h-full">
                    <SinglePaperLeaf
                      pageNum={currentSpreadPages[1]}
                      imageUrl={pageImages[currentSpreadPages[1]]}
                      aspectRatio={aspectRatio}
                      side="right"
                      darkPaperTint={darkPaperTint}
                    />
                  </div>
                </>
              ) : (
                <SinglePaperLeaf
                  pageNum={currentSpreadPages[0]}
                  imageUrl={pageImages[currentSpreadPages[0]]}
                  aspectRatio={aspectRatio}
                  side="center"
                  darkPaperTint={darkPaperTint}
                />
              )}
            </div>
          )}

          {/* ACTIVE PAGE CURL: 2-PAGE SPREAD DOUBLE-SIDED SPINE FLIP */}
          {activeTurn && isSpreadTwo && (
            <div className="relative w-full h-full flex" style={{ transformStyle: 'preserve-3d' }}>
              {activeTurn.direction >= 0 ? (
                <>
                  {/* Left Base: Old Left Page */}
                  <div className="w-1/2 h-full relative">
                    <SinglePaperLeaf
                      pageNum={activeTurn.fromPages[0]}
                      imageUrl={pageImages[activeTurn.fromPages[0]]}
                      aspectRatio={aspectRatio}
                      side="left"
                      darkPaperTint={darkPaperTint}
                    />
                  </div>

                  {/* Right Base: Revealed New Right Page */}
                  <div className="w-1/2 h-full relative">
                    <SinglePaperLeaf
                      pageNum={activeTurn.toPages[1]}
                      imageUrl={pageImages[activeTurn.toPages[1]]}
                      aspectRatio={aspectRatio}
                      side="right"
                      darkPaperTint={darkPaperTint}
                    />
                    <motion.div
                      aria-hidden="true"
                      style={{ opacity: spreadUnderShadowFwd }}
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/45 via-black/15 to-transparent"
                    />
                  </div>

                  {/* Turning Middle Leaf (Right -> Left around center spine) */}
                  <motion.div
                    style={{
                      rotateY: spreadFwdRotateY,
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute top-0 bottom-0 left-1/2 w-1/2 z-20"
                  >
                    {/* Front Face: Old Right Page */}
                    <div
                      className="absolute inset-0"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <SinglePaperLeaf
                        pageNum={activeTurn.fromPages[1]}
                        imageUrl={pageImages[activeTurn.fromPages[1]]}
                        aspectRatio={aspectRatio}
                        side="right"
                        darkPaperTint={darkPaperTint}
                      />
                      <motion.div
                        aria-hidden="true"
                        style={{ opacity: spreadFlipShadeOpacity }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/35 via-white/25 to-black/15"
                      />
                    </div>

                    {/* Back Face: New Left Page */}
                    <div
                      className="absolute inset-0"
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                    >
                      <SinglePaperLeaf
                        pageNum={activeTurn.toPages[0]}
                        imageUrl={pageImages[activeTurn.toPages[0]]}
                        aspectRatio={aspectRatio}
                        side="left"
                        darkPaperTint={darkPaperTint}
                      />
                      <motion.div
                        aria-hidden="true"
                        style={{ opacity: spreadFlipShadeOpacity }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-white/25 to-black/15"
                      />
                    </div>
                  </motion.div>
                </>
              ) : (
                <>
                  {/* Left Base: Revealed Previous Left Page */}
                  <div className="w-1/2 h-full relative">
                    <SinglePaperLeaf
                      pageNum={activeTurn.toPages[0]}
                      imageUrl={pageImages[activeTurn.toPages[0]]}
                      aspectRatio={aspectRatio}
                      side="left"
                      darkPaperTint={darkPaperTint}
                    />
                    <motion.div
                      aria-hidden="true"
                      style={{ opacity: spreadUnderShadowBwd }}
                      className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/45 via-black/15 to-transparent"
                    />
                  </div>

                  {/* Right Base: Old Right Page */}
                  <div className="w-1/2 h-full relative">
                    <SinglePaperLeaf
                      pageNum={activeTurn.fromPages[1]}
                      imageUrl={pageImages[activeTurn.fromPages[1]]}
                      aspectRatio={aspectRatio}
                      side="right"
                      darkPaperTint={darkPaperTint}
                    />
                  </div>

                  {/* Turning Middle Leaf (Left -> Right around center spine) */}
                  <motion.div
                    style={{
                      rotateY: spreadBwdRotateY,
                      transformOrigin: 'right center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute top-0 bottom-0 left-0 w-1/2 z-20"
                  >
                    {/* Front Face: Old Left Page */}
                    <div
                      className="absolute inset-0"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <SinglePaperLeaf
                        pageNum={activeTurn.fromPages[0]}
                        imageUrl={pageImages[activeTurn.fromPages[0]]}
                        aspectRatio={aspectRatio}
                        side="left"
                        darkPaperTint={darkPaperTint}
                      />
                      <motion.div
                        aria-hidden="true"
                        style={{ opacity: spreadFlipShadeOpacity }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-white/25 to-black/15"
                      />
                    </div>

                    {/* Back Face: Previous Right Page */}
                    <div
                      className="absolute inset-0"
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                    >
                      <SinglePaperLeaf
                        pageNum={activeTurn.toPages[1]}
                        imageUrl={pageImages[activeTurn.toPages[1]]}
                        aspectRatio={aspectRatio}
                        side="right"
                        darkPaperTint={darkPaperTint}
                      />
                      <motion.div
                        aria-hidden="true"
                        style={{ opacity: spreadFlipShadeOpacity }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/35 via-white/25 to-black/15"
                      />
                    </div>
                  </motion.div>
                </>
              )}
            </div>
          )}

          {/* ACTIVE PAGE CURL: SINGLE-SHEET PEEL & CURL */}
          {activeTurn && !isSpreadTwo && (
            <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
              {activeTurn.direction >= 0 ? (
                <>
                  {/* Underneath Layer: Next Sheet Already Revealed */}
                  <div className="absolute inset-0 w-full h-full flex">
                    {activeTurn.toPages.length === 2 ? (
                      <>
                        <div className="w-1/2 h-full">
                          <SinglePaperLeaf
                            pageNum={activeTurn.toPages[0]}
                            imageUrl={pageImages[activeTurn.toPages[0]]}
                            aspectRatio={aspectRatio}
                            side="left"
                            darkPaperTint={darkPaperTint}
                          />
                        </div>
                        <div className="w-1/2 h-full">
                          <SinglePaperLeaf
                            pageNum={activeTurn.toPages[1]}
                            imageUrl={pageImages[activeTurn.toPages[1]]}
                            aspectRatio={aspectRatio}
                            side="right"
                            darkPaperTint={darkPaperTint}
                          />
                        </div>
                      </>
                    ) : (
                      <SinglePaperLeaf
                        pageNum={activeTurn.toPages[0]}
                        imageUrl={pageImages[activeTurn.toPages[0]]}
                        aspectRatio={aspectRatio}
                        side="center"
                        darkPaperTint={darkPaperTint}
                      />
                    )}
                  </div>

                  {/* Moving Cast Shadow on Revealed Sheet */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[4px] z-10">
                    <motion.div
                      style={{ opacity: castShadowOpacity, x: castShadowSweepX }}
                      className="absolute inset-y-0 left-0 w-[130%] bg-gradient-to-r from-black/40 via-black/15 to-transparent"
                    />
                  </div>

                  {/* Outgoing Curling Leaf */}
                  <motion.div
                    style={{
                      rotateY: singleFwdRotateY,
                      x: singleFwdTranslateX,
                      skewY: singleFwdSkewY,
                      opacity: singleFwdOpacity,
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute inset-0 w-full h-full z-20 shadow-[-12px_10px_28px_rgba(28,25,23,0.28)]"
                  >
                    {/* Front Face */}
                    <div
                      className="absolute inset-0 w-full h-full flex overflow-hidden rounded-[4px]"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      {activeTurn.fromPages.length === 2 ? (
                        <>
                          <div className="w-1/2 h-full">
                            <SinglePaperLeaf
                              pageNum={activeTurn.fromPages[0]}
                              imageUrl={pageImages[activeTurn.fromPages[0]]}
                              aspectRatio={aspectRatio}
                              side="left"
                              darkPaperTint={darkPaperTint}
                            />
                          </div>
                          <div className="w-1/2 h-full">
                            <SinglePaperLeaf
                              pageNum={activeTurn.fromPages[1]}
                              imageUrl={pageImages[activeTurn.fromPages[1]]}
                              aspectRatio={aspectRatio}
                              side="right"
                              darkPaperTint={darkPaperTint}
                            />
                          </div>
                        </>
                      ) : (
                        <SinglePaperLeaf
                          pageNum={activeTurn.fromPages[0]}
                          imageUrl={pageImages[activeTurn.fromPages[0]]}
                          aspectRatio={aspectRatio}
                          side="center"
                          darkPaperTint={darkPaperTint}
                        />
                      )}

                      {/* Glossy Cylindrical Curl Crest Moving Across Sheet */}
                      <motion.div
                        aria-hidden="true"
                        style={{ opacity: singleFwdHighlightOpacity, x: singleFwdHighlightX }}
                        className="pointer-events-none absolute inset-y-0 left-0 w-[55%] bg-gradient-to-r from-transparent via-white/55 to-black/15"
                      />
                    </div>

                    {/* Paper Backside (Warm Textured Underside visible past 90deg) */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full rounded-[4px] bg-[#EFE9DC] dark:bg-[#2B2621] border border-[#D6CEBE] dark:border-[#3E3831] paper-grain"
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-l from-black/12 via-transparent to-white/25" />
                    </div>
                  </motion.div>
                </>
              ) : (
                <>
                  {/* Underneath Layer: Current Sheet Being Covered */}
                  <div className="absolute inset-0 w-full h-full flex">
                    {activeTurn.fromPages.length === 2 ? (
                      <>
                        <div className="w-1/2 h-full">
                          <SinglePaperLeaf
                            pageNum={activeTurn.fromPages[0]}
                            imageUrl={pageImages[activeTurn.fromPages[0]]}
                            aspectRatio={aspectRatio}
                            side="left"
                            darkPaperTint={darkPaperTint}
                          />
                        </div>
                        <div className="w-1/2 h-full">
                          <SinglePaperLeaf
                            pageNum={activeTurn.fromPages[1]}
                            imageUrl={pageImages[activeTurn.fromPages[1]]}
                            aspectRatio={aspectRatio}
                            side="right"
                            darkPaperTint={darkPaperTint}
                          />
                        </div>
                      </>
                    ) : (
                      <SinglePaperLeaf
                        pageNum={activeTurn.fromPages[0]}
                        imageUrl={pageImages[activeTurn.fromPages[0]]}
                        aspectRatio={aspectRatio}
                        side="center"
                        darkPaperTint={darkPaperTint}
                      />
                    )}
                  </div>

                  {/* Moving Cast Shadow on Base Sheet */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[4px] z-10">
                    <motion.div
                      style={{ opacity: castShadowOpacity }}
                      className="absolute inset-0 bg-gradient-to-r from-black/35 via-black/10 to-transparent"
                    />
                  </div>

                  {/* Incoming Returning Leaf Uncurling Back Into Place */}
                  <motion.div
                    style={{
                      rotateY: singleBwdRotateY,
                      x: singleBwdTranslateX,
                      skewY: singleBwdSkewY,
                      opacity: singleBwdOpacity,
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute inset-0 w-full h-full z-20 shadow-[12px_10px_28px_rgba(28,25,23,0.25)]"
                  >
                    {/* Front Face: Returning Sheet */}
                    <div
                      className="absolute inset-0 w-full h-full flex overflow-hidden rounded-[4px]"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      {activeTurn.toPages.length === 2 ? (
                        <>
                          <div className="w-1/2 h-full">
                            <SinglePaperLeaf
                              pageNum={activeTurn.toPages[0]}
                              imageUrl={pageImages[activeTurn.toPages[0]]}
                              aspectRatio={aspectRatio}
                              side="left"
                              darkPaperTint={darkPaperTint}
                            />
                          </div>
                          <div className="w-1/2 h-full">
                            <SinglePaperLeaf
                              pageNum={activeTurn.toPages[1]}
                              imageUrl={pageImages[activeTurn.toPages[1]]}
                              aspectRatio={aspectRatio}
                              side="right"
                              darkPaperTint={darkPaperTint}
                            />
                          </div>
                        </>
                      ) : (
                        <SinglePaperLeaf
                          pageNum={activeTurn.toPages[0]}
                          imageUrl={pageImages[activeTurn.toPages[0]]}
                          aspectRatio={aspectRatio}
                          side="center"
                          darkPaperTint={darkPaperTint}
                        />
                      )}

                      <motion.div
                        aria-hidden="true"
                        style={{ opacity: singleFwdHighlightOpacity, x: singleBwdHighlightX }}
                        className="pointer-events-none absolute inset-y-0 left-0 w-[55%] bg-gradient-to-r from-black/12 via-white/50 to-transparent"
                      />
                    </div>

                    {/* Paper Backside */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full rounded-[4px] bg-[#EFE9DC] dark:bg-[#2B2621] border border-[#D6CEBE] dark:border-[#3E3831] paper-grain"
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-l from-black/12 via-transparent to-white/25" />
                    </div>
                  </motion.div>
                </>
              )}
            </div>
          )}

          {/* Clickable Left/Right Margins & Interactive Corner Page Curls (at 100% Zoom) */}
          {zoom <= 1.05 && !activeTurn && (
            <>
              <button
                type="button"
                onClick={() => {
                  if (!justDraggedRef.current) onPrev();
                }}
                disabled={!canPrev}
                onMouseEnter={() => canPrev && setCornerHover('left')}
                onMouseLeave={() => setCornerHover('none')}
                aria-label="Klik tepi kiri untuk lembar sebelumnya"
                className="group absolute inset-y-0 left-0 w-[14%] z-20 cursor-pointer disabled:cursor-default focus-visible:outline-none"
              >
                {canPrev && (
                  <span className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-black/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!justDraggedRef.current) onNext();
                }}
                disabled={!canNext}
                onMouseEnter={() => canNext && setCornerHover('right')}
                onMouseLeave={() => setCornerHover('none')}
                aria-label="Klik tepi kanan untuk lembar berikutnya"
                className="group absolute inset-y-0 right-0 w-[14%] z-20 cursor-pointer disabled:cursor-default focus-visible:outline-none"
              >
                {canNext && (
                  <span className="absolute inset-y-0 right-0 w-full bg-gradient-to-l from-black/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                )}
              </button>

              {/* Interactive Bottom-Left Corner Curl */}
              {canPrev && (
                <div
                  onMouseEnter={() => setCornerHover('left')}
                  onMouseLeave={() => setCornerHover('none')}
                >
                  <CornerCurl
                    position="bottom-left"
                    size={leftCurlSize}
                    peekImageUrl={pageImages[prevPeekPage]}
                    darkPaperTint={darkPaperTint}
                    onClick={() => {
                      if (!justDraggedRef.current) onPrev();
                    }}
                    ariaLabel="Lipat sudut kiri untuk kembali ke lembar sebelumnya"
                  />
                </div>
              )}

              {/* Interactive Bottom-Right Corner Curl */}
              {canNext && (
                <div
                  onMouseEnter={() => setCornerHover('right')}
                  onMouseLeave={() => setCornerHover('none')}
                >
                  <CornerCurl
                    position="bottom-right"
                    size={rightCurlSize}
                    peekImageUrl={pageImages[nextPeekPage]}
                    darkPaperTint={darkPaperTint}
                    onClick={() => {
                      if (!justDraggedRef.current) onNext();
                    }}
                    ariaLabel="Lipat sudut kanan untuk ke lembar berikutnya"
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
