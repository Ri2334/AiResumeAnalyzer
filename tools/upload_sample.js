const fs = require('fs');
const path = require('path');

(async () => {
  try {
    const filePath = path.join(__dirname, '..', 'backend', 'sample.pdf');
    const fileBuffer = fs.readFileSync(filePath);
    const boundary = '----NodeMultipartBoundary' + Math.random().toString(16).slice(2);
    const CRLF = '\r\n';

    const pre = `--${boundary}${CRLF}Content-Disposition: form-data; name="resume"; filename="sample.pdf"${CRLF}Content-Type: application/pdf${CRLF}${CRLF}`;
    const post = `${CRLF}--${boundary}--${CRLF}`;

    const body = Buffer.concat([Buffer.from(pre, 'utf8'), fileBuffer, Buffer.from(post, 'utf8')]);

    const res = await fetch('http://localhost:5000/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'multipart/form-data; boundary=' + boundary },
      body,
      // increase timeout if needed
    });

    const text = await res.text();
    console.log('STATUS', res.status);
    console.log('RESPONSE:', text);
  } catch (err) {
    console.error('ERROR:', err);
  }
})();
