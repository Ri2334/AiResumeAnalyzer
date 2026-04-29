const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const outPath = path.join(__dirname, '..', 'backend', 'sample.pdf');
const doc = new PDFDocument({ size: 'LETTER', margin: 50 });
const stream = fs.createWriteStream(outPath);

doc.pipe(stream);

doc.fontSize(20).text('John Doe', { continued: false });
doc.moveDown();
doc.fontSize(12).text('Software Engineer');
doc.moveDown();

doc.fontSize(11).text('Summary:');
doc.fontSize(10).text('Experienced software engineer with 5 years of full-stack experience, strong in JavaScript, Node.js, React, and cloud deployment. Familiar with REST APIs, test-driven development, and CI/CD.');

doc.moveDown();
doc.fontSize(11).text('Skills:');
doc.fontSize(10).text('- JavaScript, Node.js\n- React\n- Express\n- Docker\n- AWS/GCP');

doc.end();

stream.on('finish', () => {
  console.log('Sample PDF written to', outPath);
});
stream.on('error', (err) => {
  console.error('Error writing PDF:', err);
});
