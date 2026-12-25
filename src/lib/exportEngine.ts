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

/**
 * Exports a DOM artboard element to PNG, JPG, or PDF.
 * Before capture, any live WebGL canvases inside the element are safely snapshotted
 * via an overlay img clone if needed so the exported raster never misses GLSL shaders.
 */
export async function exportArtboard(
  node: HTMLElement,
  options: ExportOptions
): Promise<void> {
  const aspectSpec = ASPECTS[options.aspect];
  const rect = node.getBoundingClientRect();
  const baseRatio = rect.width > 0 ? aspectSpec.exportWidth / rect.width : options.scale;
  const pixelRatio = Math.min(3.5, Math.max(1, (baseRatio * options.scale) / 2));

  // Snapshot active WebGL canvases to temporary <img> overlays so html-to-image captures shader output
  const canvases = Array.from(node.querySelectorAll('canvas'));
  const tempImages: HTMLImageElement[] = [];
  const hiddenCanvases: { canvas: HTMLCanvasElement; visibility: string }[] = [];

  for (const canvas of canvases) {
    try {
      const dataUrl = canvas.toDataURL('image/png');
      if (dataUrl && dataUrl.length > 64) {
        const img = document.createElement('img');
        img.src = dataUrl;
        img.style.position = canvas.style.position || 'absolute';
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
      // Ignore tainted or uninitialized canvas
    }
  }

  const cleanFileName = options.fileName
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'aestatic-export';

  const filter = (el: HTMLElement) => {
    if (el.dataset && el.dataset.exportExclude === 'true') return false;
    return true;
  };

  try {
    const commonConfig = {
      pixelRatio,
      cacheBust: true,
      backgroundColor: options.backgroundColor || '#fffcfc',
      filter,
    };

    if (options.format === 'png') {
      const dataUrl = await toPng(node, commonConfig);
      triggerDownload(dataUrl, `${cleanFileName}.png`);
    } else if (options.format === 'jpg') {
      const dataUrl = await toJpeg(node, { ...commonConfig, quality: 0.94 });
      triggerDownload(dataUrl, `${cleanFileName}.jpg`);
    } else {
      const dataUrl = await toPng(node, commonConfig);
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
      pdf.addImage(dataUrl, 'PNG', 0, 0, aspectSpec.exportWidth, aspectSpec.exportHeight, undefined, 'FAST');
      pdf.save(`${cleanFileName}.pdf`);
    }
  } finally {
    tempImages.forEach((img) => img.remove());
    hiddenCanvases.forEach(({ canvas, visibility }) => {
      canvas.style.visibility = visibility;
    });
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
