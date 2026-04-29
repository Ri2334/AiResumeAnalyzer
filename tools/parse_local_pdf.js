const fs = require('fs');
const pdfParsePkg = require('pdf-parse');
const pdfParse = pdfParsePkg.default || pdfParsePkg;
const path = require('path');

// dump the package shape to help debug import issues
(async () => {
  try {
    console.log('pdf-parse package keys:', Object.keys(pdfParsePkg));
    console.log('pdf-parse type of default:', typeof pdfParsePkg.default);
    const filePath = path.join(__dirname, '..', 'backend', 'sample.pdf');
    const data = fs.readFileSync(filePath);
    if (typeof pdfParse === 'function') {
      const parsed = await pdfParse(data);
      console.log('Parsed text length:', parsed.text.length);
      console.log('Text snippet:\n', parsed.text.slice(0, 300));
    } else {
      console.log('pdfParse is not a function, attempting fallback import path');
      const pdfParseLib = require('pdf-parse/lib/pdf-parse.js');
      const parsed = await pdfParseLib(data);
      console.log('Parsed (fallback) text length:', parsed.text.length);
      console.log('Text snippet:\n', parsed.text.slice(0, 300));
    }
  } catch (err) {
    console.error('PARSE ERROR:', err && err.stack ? err.stack : err);
  }
})();
