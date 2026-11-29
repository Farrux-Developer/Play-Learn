/**
 * Offline zero-points stage certificate SVG -> PNG download generator.
 */
export function buildCertificateSvg(params: {
  learnerName: string;
  stationTitle: string;
  stationCity: string;
  dateStr: string;
}): string {
  const safeName = (params.learnerName || 'Oʻquvchi').replace(/[<>&"]/g, '');
  const safeStation = params.stationTitle.replace(/[<>&"]/g, '');
  const safeCity = params.stationCity.replace(/[<>&"]/g, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="840" viewBox="0 0 1200 840">
  <rect width="1200" height="840" fill="#F5F8FC"/>
  <rect x="28" y="28" width="1144" height="784" rx="24" fill="#FFFFFF" stroke="#1B3A9E" stroke-width="6"/>
  <rect x="44" y="44" width="1112" height="752" rx="16" fill="none" stroke="#12A39A" stroke-width="2" stroke-dasharray="10 6"/>
  <text x="600" y="130" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="700" fill="#1B3A9E">OʻYNA VA OʻRGAN · NOLDAN IT USTASIGACHA</text>
  <text x="600" y="210" text-anchor="middle" font-family="sans-serif" font-size="56" font-weight="800" fill="#0F1A33">SERTIFIKAT</text>
  <text x="600" y="290" text-anchor="middle" font-family="sans-serif" font-size="24" fill="#3A4A68">Ushbu hujjat egasi quyidagi Ipak yoʻli bosqichini amaliy tarzda yakunladi:</text>
  <text x="600" y="385" text-anchor="middle" font-family="sans-serif" font-size="52" font-weight="800" fill="#1B3A9E">${safeName}</text>
  <line x1="300" y1="415" x2="900" y2="415" stroke="#12A39A" stroke-width="4"/>
  <text x="600" y="495" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="700" fill="#0F1A33">${safeCity} — ${safeStation}</text>
  <text x="600" y="565" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#086963">Barcha amaliy mashqlar va bosqich tekshiruvi raqamli bahosiz muvaffaqiyatli bajarildi</text>
  <text x="160" y="720" font-family="monospace" font-size="22" fill="#3A4A68">Sana: ${params.dateStr}</text>
  <text x="1040" y="720" text-anchor="end" font-family="sans-serif" font-size="22" font-weight="700" fill="#1B3A9E">Ipak yoʻli ustaxonasi</text>
</svg>`;
}

export async function downloadStationCertificatePng(params: {
  learnerName: string;
  stationTitle: string;
  stationCity: string;
  dateStr: string;
  slug: string;
}): Promise<void> {
  const svg = buildCertificateSvg(params);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('SVG load error'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 840;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `oyna-sertifikat-${params.slug}.png`;
      a.click();
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}
