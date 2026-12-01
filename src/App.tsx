import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  FileText,
  List,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BOOK_SECTIONS, PDF_FILE_URL, QUICK_CHAPTERS } from './data/bookSections';
import { usePdfPages } from './hooks/usePdfPages';
import { PaperSheetStage, ViewMode } from './components/PaperSheetStage';
import { ContentsDrawer } from './components/ContentsDrawer';
import { playPaperTurnSound } from './utils/paperSound';

function getSpreadPages(page: number, mode: ViewMode, numPages: number): number[] {
  const safePage = Math.max(1, Math.min(page, numPages));
  if (mode === 'single') {
    return [safePage];
  }
  if (safePage === 1) {
    return [1];
  }
  if (safePage === numPages && numPages % 2 === 0) {
    return [numPages];
  }
  const left = safePage % 2 === 0 ? safePage : safePage - 1;
  const right = left + 1;
  if (right <= numPages && !(right === numPages && numPages % 2 === 0)) {
    return [left, right];
  }
  if (right <= numPages && numPages === 20 && left === 18) {
    return [18, 19];
  }
  return [left];
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [direction, setDirection] = useState<number>(1);
  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [isDark, setIsDark] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [isContentsOpen, setIsContentsOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobileViewport(window.innerWidth < 768);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  // Sync dark class on <html>
  useEffect(() => {
    const rootEl = document.documentElement;
    if (isDark) {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
  }, [isDark]);

  // Sync fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const effectiveMode: ViewMode = isMobileViewport ? 'single' : viewMode;

  const activeSpreadPages = useMemo(
    () => getSpreadPages(currentPage, effectiveMode, 20),
    [currentPage, effectiveMode]
  );

  const {
    numPages,
    pageImages,
    thumbImages,
    aspectRatio,
    isLoadingDoc,
    docError,
    ensureAllThumbs,
  } = usePdfPages(PDF_FILE_URL, activeSpreadPages);

  const finalSpreadPages = useMemo(
    () => getSpreadPages(currentPage, effectiveMode, numPages),
    [currentPage, effectiveMode, numPages]
  );

  const firstVisiblePage = finalSpreadPages[0] ?? 1;
  const lastVisiblePage = finalSpreadPages[finalSpreadPages.length - 1] ?? 1;

  const canPrev = firstVisiblePage > 1;
  const canNext = lastVisiblePage < numPages;

  const goToPage = useCallback(
    (targetPage: number, explicitDirection?: number) => {
      const clamped = Math.max(1, Math.min(targetPage, numPages));
      if (clamped === currentPage) return;
      const dir = explicitDirection ?? (clamped > currentPage ? 1 : -1);
      setDirection(dir);
      setCurrentPage(clamped);
      if (soundEnabled) {
        playPaperTurnSound();
      }
    },
    [currentPage, numPages, soundEnabled]
  );

  const handlePrev = useCallback(() => {
    if (!canPrev) return;
    if (effectiveMode === 'single') {
      goToPage(firstVisiblePage - 1, -1);
    } else {
      const target = firstVisiblePage <= 2 ? 1 : firstVisiblePage - 2;
      goToPage(target, -1);
    }
  }, [canPrev, effectiveMode, firstVisiblePage, goToPage]);

  const handleNext = useCallback(() => {
    if (!canNext) return;
    if (effectiveMode === 'single') {
      goToPage(lastVisiblePage + 1, 1);
    } else {
      const target = lastVisiblePage + 1;
      goToPage(target, 1);
    }
  }, [canNext, effectiveMode, lastVisiblePage, goToPage]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && rootRef.current) {
        await rootRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes
    }
  }, []);

  const handleOpenContents = useCallback(() => {
    ensureAllThumbs();
    setIsContentsOpen(true);
  }, [ensureAllThumbs]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isContentsOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToPage(1, -1);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToPage(numPages, 1);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        void toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, goToPage, isContentsOpen, numPages, toggleFullscreen]);

  const activeMeta = BOOK_SECTIONS[firstVisiblePage - 1] ?? BOOK_SECTIONS[0];
  const progressPercent = Math.round((lastVisiblePage / numPages) * 100);

  return (
    <div
      ref={rootRef}
      className="h-dvh w-full flex flex-col bg-[#F6F2EA] dark:bg-[#171513] text-[#1C1917] dark:text-[#F5F2EB] transition-colors duration-200 overflow-hidden"
    >
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="relative z-30 flex items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 h-14 bg-[#FAF7F0] dark:bg-[#1E1B18] border-b border-[#DED7CA] dark:border-[#332E29] shrink-0">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => goToPage(1)}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1E3A8A] dark:text-[#93C5FD] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] rounded-sm"
        >
          Sholawat KSM
        </button>

        {/* Zone 2: 5 concise single-line section links */}
        <nav
          aria-label="Bagian Kitab"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#57534E] dark:text-[#A8A29E]"
        >
          {QUICK_CHAPTERS.map((chap, idx) => {
            const nextChapPage = QUICK_CHAPTERS[idx + 1]?.page ?? numPages + 1;
            const isCurrentChapter =
              firstVisiblePage >= chap.page && firstVisiblePage < nextChapPage;

            return (
              <button
                key={chap.label}
                type="button"
                onClick={() => goToPage(chap.page)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] rounded-sm ${
                  isCurrentChapter
                    ? 'text-[#1E3A8A] dark:text-[#93C5FD] font-semibold'
                    : 'hover:text-[#1C1917] dark:hover:text-[#F5F2EB]'
                }`}
              >
                {chap.label}
                {isCurrentChapter && (
                  <span className="absolute inset-x-0 -bottom-[13px] h-[2px] bg-[#1E3A8A] dark:bg-[#93C5FD]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1E3A8A]"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Keluar Layar Penuh</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Layar Penuh</span>
              </>
            )}
          </button>
        </div>

        {/* Hairline Reading Progress */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent pointer-events-none"
        >
          <div
            className="h-full bg-[#1E3A8A]/45 dark:bg-[#93C5FD]/50 transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Main Archival Desk Canvas */}
      <main className="relative flex-1 flex flex-col min-h-0 archival-desk overflow-hidden">
        {/* Quiet Editorial Sheet Caption above stage */}
        <div className="flex items-center justify-between px-4 sm:px-8 pt-3 pb-1 text-xs text-[#57534E] dark:text-[#A8A29E] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-medium text-[#1C1917] dark:text-[#E7E5E4] truncate">
              {activeMeta.title}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline truncate text-[#78716C] dark:text-[#A8A29E]">
              {activeMeta.subtitle}
            </span>
          </div>
          <div className="font-mono-num shrink-0 whitespace-nowrap">
            {finalSpreadPages.length === 2
              ? `Lembar ${String(finalSpreadPages[0]).padStart(2, '0')}–${String(finalSpreadPages[1]).padStart(2, '0')} / ${numPages}`
              : `Lembar ${String(firstVisiblePage).padStart(2, '0')} / ${numPages}`}
          </div>
        </div>

        {/* Tactile Paper Sheet Stage */}
        <PaperSheetStage
          currentSpreadPages={finalSpreadPages}
          direction={direction}
          viewMode={effectiveMode}
          zoom={zoom}
          aspectRatio={aspectRatio}
          numPages={numPages}
          pageImages={pageImages}
          isLoadingDoc={isLoadingDoc}
          docError={docError}
          canPrev={canPrev}
          canNext={canNext}
          onPrev={handlePrev}
          onNext={handleNext}
          darkPaperTint={isDark}
        />
      </main>

      {/* Bottom Workspace Control Rail */}
      <footer className="relative z-30 flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8 h-14 bg-[#FAF7F0] dark:bg-[#1E1B18] border-t border-[#DED7CA] dark:border-[#332E29] shrink-0">
        {/* Left: Prev / Next + Page Scrubber */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={!canPrev}
            aria-label="Lembar Sebelumnya"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md border border-[#D6CEBE] dark:border-[#3A342D] bg-[#F5F0E6] dark:bg-[#26221E] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#EDE6D8] dark:hover:bg-[#312C27] disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline ml-1">Sebelumnya</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!canNext}
            aria-label="Lembar Berikutnya"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md border border-[#D6CEBE] dark:border-[#3A342D] bg-[#F5F0E6] dark:bg-[#26221E] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#EDE6D8] dark:hover:bg-[#312C27] disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            <span className="hidden sm:inline mr-1">Berikutnya</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Quick Page Range Scrubber + View Mode Segmented Control */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="hidden xl:flex items-center gap-3 w-48">
            <input
              type="range"
              min={1}
              max={numPages}
              value={firstVisiblePage}
              onChange={(e) => goToPage(Number(e.target.value))}
              aria-label="Geser nomor lembaran"
              className="w-full h-1.5 accent-[#1E3A8A] dark:accent-[#93C5FD] cursor-pointer"
            />
          </div>

          {/* 1 Lembar / 2 Lembar Segmented Control (Desktop/Tablet) */}
          <div
            role="group"
            aria-label="Mode Tampilan Kertas"
            className="hidden md:flex items-center gap-1 p-1 bg-[#EDE7DA] dark:bg-[#27231F] rounded-md border border-[#DDD5C7] dark:border-[#36302A]"
          >
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'single'
                  ? 'bg-[#FAF7F0] dark:bg-[#37312B] text-[#1C1917] dark:text-[#F5F2EB] shadow-xs'
                  : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F5F2EB]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>1 Lembar</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('spread')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'spread'
                  ? 'bg-[#FAF7F0] dark:bg-[#37312B] text-[#1C1917] dark:text-[#F5F2EB] shadow-xs'
                  : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F5F2EB]'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>2 Lembar</span>
            </button>
          </div>
        </div>

        {/* Right: Zoom, Sound, Theme, Contents */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Zoom Controls */}
          <div className="hidden sm:flex items-center border border-[#D6CEBE] dark:border-[#3A342D] rounded-md bg-[#F5F0E6] dark:bg-[#26221E]">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
              disabled={zoom <= 1}
              aria-label="Perkecil kertas"
              className="w-9 h-9 flex items-center justify-center text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#EDE6D8] dark:hover:bg-[#312C27] disabled:opacity-35 rounded-l-md transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset ukuran kertas"
              className="px-2 h-9 font-mono-num text-xs text-[#57534E] dark:text-[#D6D3D1] hover:text-[#1C1917] dark:hover:text-white border-x border-[#D6CEBE] dark:border-[#3A342D] cursor-pointer"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
              disabled={zoom >= 2}
              aria-label="Perbesar kertas"
              className="w-9 h-9 flex items-center justify-center text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#EDE6D8] dark:hover:bg-[#312C27] disabled:opacity-35 rounded-r-md transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Paper Turn Sound Toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? 'Matikan suara kertas' : 'Aktifkan suara kertas'}
            title={soundEnabled ? 'Suara kertas aktif' : 'Suara kertas nonaktif'}
            className={`min-w-[40px] min-h-[40px] px-2.5 flex items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
              soundEnabled
                ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#93C5FD]/45 dark:bg-[#93C5FD]/15 dark:text-[#93C5FD]'
                : 'border-[#D6CEBE] dark:border-[#3A342D] bg-[#F5F0E6] dark:bg-[#26221E] text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F5F2EB]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Day / Night Reading Mode */}
          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            aria-label={isDark ? 'Ganti ke mode siang' : 'Ganti ke mode malam'}
            title={isDark ? 'Mode Siang' : 'Mode Malam'}
            className="min-w-[40px] min-h-[40px] px-2.5 flex items-center justify-center rounded-md border border-[#D6CEBE] dark:border-[#3A342D] bg-[#F5F0E6] dark:bg-[#26221E] text-[#57534E] dark:text-[#D6D3D1] hover:text-[#1C1917] dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Contents / Index Drawer Button */}
          <button
            type="button"
            onClick={handleOpenContents}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 sm:px-4 py-1.5 text-xs font-medium rounded-md border border-[#D6CEBE] dark:border-[#3A342D] bg-[#F5F0E6] dark:bg-[#26221E] text-[#1C1917] dark:text-[#F5F2EB] hover:bg-[#EDE6D8] dark:hover:bg-[#312C27] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            <List className="w-4 h-4 hidden sm:inline" />
            <BookOpen className="w-4 h-4 sm:hidden" />
            <span>Daftar Isi</span>
          </button>
        </div>
      </footer>

      {/* Slide-Over Contents Drawer */}
      <ContentsDrawer
        isOpen={isContentsOpen}
        onClose={() => setIsContentsOpen(false)}
        activePages={finalSpreadPages}
        thumbImages={thumbImages}
        onSelectPage={(page) => goToPage(page)}
      />
    </div>
  );
}
