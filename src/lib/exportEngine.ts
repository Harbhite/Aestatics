import { toPng, toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { AspectId } from '../types/aestatic';
import { ASPECTS } from './themes';

export type ExportFormat = 'png' | 'jpg' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  scale: 1 | 2 | 3;
  aspect: AspectId;
  fileName: string;
  backgroundColor?: string;
}

interface SnapshotRestore {
  removeTemp: () => void;
}

function snapshotWebGlCanvases(node: HTMLElement): SnapshotRestore {
  const canvases = Array.from(node.querySelectorAll('canvas'));
  const tempImages: HTMLImageElement[] = [];
  const hiddenCanvases: { canvas: HTMLCanvasElement; visibility: string }[] = [];

  for (const canvas of canvases) {
    try {
      const dataUrl = canvas.toDataURL('image/png');
      if (dataUrl && dataUrl.length > 64) {
        const img = document.createElement('img');
        img.src = dataUrl;
        img.alt = '';
        img.style.position = 'absolute';
        img.style.inset = '0';
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.style.pointerEvents = 'none';
        img.style.opacity = canvas.style.opacity || '1';
        img.dataset.exportClone = 'true';
        canvas.parentElement?.insertBefore(img, canvas);
        tempImages.push(img);
        hiddenCanvases.push({ canvas, visibility: canvas.style.visibility });
        canvas.style.visibility = 'hidden';
      }
    } catch {
      // Skip tainted or unavailable WebGL canvas safely
    }
  }

  return {
    removeTemp: () => {
      tempImages.forEach((img) => img.remove());
      hiddenCanvases.forEach(({ canvas, visibility }) => {
        canvas.style.visibility = visibility;
      });
    },
  };
}

function computePixelRatio(node: HTMLElement, aspect: AspectId, scale: 1 | 2 | 3): number {
  const spec = ASPECTS[aspect];
  const rect = node.getBoundingClientRect();
  const baseRatio = rect.width > 0 ? spec.exportWidth / rect.width : 1;
  const multiplier = scale === 1 ? 1 : scale === 2 ? 1.5 : 2;
  // Cap so maximum raster side stays under 3800px to avoid browser memory exhaustion
  const maxSafeRatio = rect.width > 0 ? 3600 / Math.max(rect.width, rect.height) : 3;
  return Math.min(maxSafeRatio, Math.max(1, baseRatio * multiplier));
}

async function captureWithFontFallback(
  node: HTMLElement,
  format: 'png' | 'jpg',
  config: Parameters<typeof toPng>[1]
): Promise<string> {
  try {
    return format === 'jpg'
      ? await toJpeg(node, { ...config, quality: 0.94 })
      : await toPng(node, config);
  } catch {
    // Retry with skipFonts in case external Google Fonts stylesheet blocks CORS reading
    const safeConfig = { ...config, skipFonts: true };
    return format === 'jpg'
      ? await toJpeg(node, { ...safeConfig, quality: 0.94 })
      : await toPng(node, safeConfig);
  }
}

export async function exportArtboard(
  node: HTMLElement,
  options: ExportOptions
): Promise<{ width: number; height: number }> {
  const aspectSpec = ASPECTS[options.aspect];
  const pixelRatio = computePixelRatio(node, options.aspect, options.scale);
  const scaleLabel = options.scale === 1 ? 1 : options.scale === 2 ? 1.5 : 2;

  // Let any pending React paint settle cleanly
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  const restore = snapshotWebGlCanvases(node);
  const cleanFileName =
    options.fileName
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'aestatic-export';

  const filter = (el: HTMLElement) => {
    if (el?.dataset?.exportExclude === 'true') return false;
    return true;
  };

  try {
    const commonConfig = {
      pixelRatio,
      cacheBust: false,
      backgroundColor: options.backgroundColor || '#fefffc',
      filter,
    };

    if (options.format === 'png') {
      const dataUrl = await captureWithFontFallback(node, 'png', commonConfig);
      triggerDownload(dataUrl, `${cleanFileName}.png`);
    } else if (options.format === 'jpg') {
      const dataUrl = await captureWithFontFallback(node, 'jpg', commonConfig);
      triggerDownload(dataUrl, `${cleanFileName}.jpg`);
    } else {
      const dataUrl = await captureWithFontFallback(node, 'png', commonConfig);
      const pdf = new jsPDF({
        orientation: aspectSpec.pdfOrientation,
        unit: 'px',
        format: [aspectSpec.exportWidth, aspectSpec.exportHeight],
        compress: true,
      });
      pdf.setProperties({
        title: options.fileName,
        creator: 'Aestatics Studio',
        subject: 'Editorial Infographic Export',
      });
      pdf.addImage(
        dataUrl,
        'PNG',
        0,
        0,
        aspectSpec.exportWidth,
        aspectSpec.exportHeight,
        undefined,
        'FAST'
      );
      pdf.save(`${cleanFileName}.pdf`);
    }

    return {
      width: Math.round(aspectSpec.exportWidth * scaleLabel),
      height: Math.round(aspectSpec.exportHeight * scaleLabel),
    };
  } finally {
    restore.removeTemp();
  }
}

export async function copyArtboardPngToClipboard(
  node: HTMLElement,
  aspect: AspectId,
  backgroundColor?: string
): Promise<void> {
  const pixelRatio = computePixelRatio(node, aspect, 2);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const restore = snapshotWebGlCanvases(node);
  try {
    const dataUrl = await captureWithFontFallback(node, 'png', {
      pixelRatio,
      cacheBust: false,
      backgroundColor: backgroundColor || '#fefffc',
      filter: (el: HTMLElement) => el?.dataset?.exportExclude !== 'true',
    });
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    } else {
      throw new Error('Clipboard image copy is not supported in this browser.');
    }
  } finally {
    restore.removeTemp();
  }
}

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
