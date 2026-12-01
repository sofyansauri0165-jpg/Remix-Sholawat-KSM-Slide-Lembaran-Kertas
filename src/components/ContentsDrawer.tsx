import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { BOOK_SECTIONS } from '../data/bookSections';

interface ContentsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activePages: number[];
  thumbImages: Record<number, string>;
  onSelectPage: (page: number) => void;
}

export function ContentsDrawer({
  isOpen,
  onClose,
  activePages,
  thumbImages,
  onSelectPage,
}: ContentsDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[2px]"
          />

          {/* Slide-over Paper Index Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Daftar Isi Lembaran Kertas"
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#FAF7F0] dark:bg-[#1E1B18] border-l border-[#DED7CA] dark:border-[#332E29] shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DED7CA] dark:border-[#332E29]">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                  Daftar Lembaran
                </h2>
                <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-0.5">
                  20 Lembar · Sholawat Rutinan Malam Minggu
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup Daftar Lembaran"
                className="w-10 h-10 flex items-center justify-center rounded-lg text-[#57534E] dark:text-[#A8A29E] hover:bg-[#EDE6D8] dark:hover:bg-[#2C2722] hover:text-[#1C1917] dark:hover:text-[#F5F2EB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
              {BOOK_SECTIONS.map((item) => {
                const isActive = activePages.includes(item.page);
                const thumb = thumbImages[item.page];

                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => {
                      onSelectPage(item.page);
                      onClose();
                    }}
                    className={`w-full text-left flex items-center gap-4 p-2.5 rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                      isActive
                        ? 'bg-[#EFE8DA] dark:bg-[#2B2621] border-[#1E3A8A]/45 dark:border-[#93C5FD]/40'
                        : 'bg-transparent border-transparent hover:bg-[#F3EDE2] dark:hover:bg-[#25211D] hover:border-[#DED7CA] dark:hover:border-[#332E29]'
                    }`}
                  >
                    {/* Miniature Paper Sheet Preview */}
                    <div className="w-12 h-[68px] shrink-0 rounded-[2px] overflow-hidden bg-white border border-[#D6CEBE] dark:border-[#3E3831] shadow-xs flex items-center justify-center">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={`Pratinjau lembar ${item.page}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-mono-num text-[11px] text-[#78716C]">
                          {String(item.page).padStart(2, '0')}
                        </span>
                      )}
                    </div>

                    {/* Unboxed Editorial Metadata */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
                        <span className="font-mono-num font-medium text-[#1E3A8A] dark:text-[#93C5FD]">
                          {String(item.page).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{item.chapter}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F2EB] truncate mt-0.5">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#57534E] dark:text-[#A8A29E] truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
