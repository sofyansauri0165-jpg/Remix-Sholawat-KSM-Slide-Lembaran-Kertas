import { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface UsePdfPagesResult {
  numPages: number;
  pageImages: Record<number, string>;
  thumbImages: Record<number, string>;
  aspectRatio: number;
  isLoadingDoc: boolean;
  docError: string | null;
  ensurePageRendered: (pageNum: number) => void;
  ensureAllThumbs: () => void;
}

function canvasToObjectUrl(canvas: HTMLCanvasElement, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Gagal membuat gambar halaman.'));
          return;
        }
        resolve(URL.createObjectURL(blob));
      },
      'image/webp',
      quality
    );
  });
}

export function usePdfPages(pdfUrl: string, activePages: number[]): UsePdfPagesResult {
  const [numPages, setNumPages] = useState<number>(20);
  const [pageImages, setPageImages] = useState<Record<number, string>>({});
  const [thumbImages, setThumbImages] = useState<Record<number, string>>({});
  const [aspectRatio, setAspectRatio] = useState<number>(0.707);
  const [isLoadingDoc, setIsLoadingDoc] = useState<boolean>(true);
  const [docError, setDocError] = useState<string | null>(null);

  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const renderedPagesRef = useRef<Set<number>>(new Set());
  const inFlightPagesRef = useRef<Set<number>>(new Set());
  const renderedThumbsRef = useRef<Set<number>>(new Set());
  const inFlightThumbsRef = useRef<Set<number>>(new Set());
  const objectUrlsRef = useRef<string[]>([]);
  const mountedRef = useRef<boolean>(true);

  const renderSinglePage = useCallback(async (pageNum: number, scale: number, isThumb: boolean) => {
    const doc = pdfDocRef.current;
    if (!doc || pageNum < 1 || pageNum > doc.numPages) return;

    const doneSet = isThumb ? renderedThumbsRef.current : renderedPagesRef.current;
    const flightSet = isThumb ? inFlightThumbsRef.current : inFlightPagesRef.current;

    if (doneSet.has(pageNum) || flightSet.has(pageNum)) return;
    flightSet.add(pageNum);

    try {
      const page = await doc.getPage(pageNum);
      if (!mountedRef.current) return;

      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      // Crisp warm paper white backing
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvas,
        canvasContext: ctx,
        viewport,
      }).promise;

      if (!mountedRef.current) return;

      const url = await canvasToObjectUrl(canvas, isThumb ? 0.82 : 0.94);
      if (!mountedRef.current) {
        URL.revokeObjectURL(url);
        return;
      }

      objectUrlsRef.current.push(url);
      doneSet.add(pageNum);

      if (isThumb) {
        setThumbImages((prev) => ({ ...prev, [pageNum]: url }));
      } else {
        setPageImages((prev) => ({ ...prev, [pageNum]: url }));
      }
    } catch (err) {
      console.error(`Error rendering PDF page ${pageNum}:`, err);
    } finally {
      flightSet.delete(pageNum);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    setIsLoadingDoc(true);
    setDocError(null);

    const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });

    loadingTask.promise
      .then(async (doc) => {
        if (!mountedRef.current) return;
        pdfDocRef.current = doc;
        setNumPages(doc.numPages);

        // Compute natural page aspect ratio from page 1
        try {
          const firstPage = await doc.getPage(1);
          const vp = firstPage.getViewport({ scale: 1 });
          if (mountedRef.current && vp.height > 0) {
            setAspectRatio(vp.width / vp.height);
          }
        } catch {
          // Keep default A4 ratio
        }

        if (mountedRef.current) {
          setIsLoadingDoc(false);
        }
      })
      .catch((err) => {
        if (!mountedRef.current) return;
        console.error('Failed to load PDF:', err);
        setDocError('Gagal memuat berkas PDF Sholawat KSM. Pastikan file tersedia.');
        setIsLoadingDoc(false);
      });

    return () => {
      mountedRef.current = false;
      void loadingTask.destroy();
      for (const url of objectUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
      objectUrlsRef.current = [];
      renderedPagesRef.current.clear();
      inFlightPagesRef.current.clear();
      renderedThumbsRef.current.clear();
      inFlightThumbsRef.current.clear();
      pdfDocRef.current = null;
    };
  }, [pdfUrl]);

  const ensurePageRendered = useCallback(
    (pageNum: number) => {
      // High-res scale (2.3x) so Arabic calligraphy & harakat remain crisp when zoomed
      void renderSinglePage(pageNum, 2.3, false);
    },
    [renderSinglePage]
  );

  // Render active pages immediately and prefetch adjacent sheets
  useEffect(() => {
    if (isLoadingDoc || !pdfDocRef.current) return;

    const priorityQueue = new Set<number>();
    for (const p of activePages) {
      if (p >= 1 && p <= numPages) priorityQueue.add(p);
    }
    for (const p of activePages) {
      if (p + 1 <= numPages) priorityQueue.add(p + 1);
      if (p - 1 >= 1) priorityQueue.add(p - 1);
      if (p + 2 <= numPages) priorityQueue.add(p + 2);
    }

    for (const p of priorityQueue) {
      void renderSinglePage(p, 2.3, false);
    }
  }, [activePages, isLoadingDoc, numPages, renderSinglePage]);

  const ensureAllThumbs = useCallback(() => {
    const doc = pdfDocRef.current;
    if (!doc) return;

    let index = 1;
    const step = async () => {
      while (index <= doc.numPages && mountedRef.current) {
        const current = index++;
        if (!renderedThumbsRef.current.has(current)) {
          await renderSinglePage(current, 0.45, true);
        }
      }
    };
    void step();
  }, [renderSinglePage]);

  return {
    numPages,
    pageImages,
    thumbImages,
    aspectRatio,
    isLoadingDoc,
    docError,
    ensurePageRendered,
    ensureAllThumbs,
  };
}
