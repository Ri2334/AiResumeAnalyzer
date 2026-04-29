const fs = require('fs');
const path = require('path');
(async () => {
  try {
    let pdfjs;
    try {
      pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    } catch (e) {
      // fallback to main ESM build
      pdfjs = await import('pdfjs-dist/build/pdf.mjs');
    }
    const filePath = path.join(__dirname, '..', 'backend', 'sample.pdf');
    const buf = fs.readFileSync(filePath);
    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buf) });
    const pdf = await loadingTask.promise;
    console.log('pages', pdf.numPages);
    let text = '';
    for (let i=1;i<=pdf.numPages;i++){
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map(s=>s.str||'').join(' ') + '\n';
    }
    console.log('text length', text.length);
    console.log(text.slice(0,300));
  } catch (err) {
    console.error('ERR', err && err.stack?err.stack:err);
  }
})();
