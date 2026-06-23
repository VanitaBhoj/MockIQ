const normalizeResumeText = (text: string) => text.replace(/\u0000/g, ' ').replace(/\s+/g, ' ').trim();

export async function extractResumePdfText(file: File, onPage?: (current: number, total: number) => void) {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data });
  const document = await loadingTask.promise;
  const pages: string[] = [];

  try {
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .filter(Boolean)
        .join(' ');

      pages.push(pageText);
      onPage?.(pageNumber, document.numPages);
    }
  } finally {
    await loadingTask.destroy();
  }

  return {
    pageCount: pages.length,
    text: normalizeResumeText(pages.join(' ')).slice(0, 30_000),
  };
}
