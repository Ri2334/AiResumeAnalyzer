const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const outPath = path.join(__dirname, '..', 'backend', 'real_resume.pdf');
const doc = new PDFDocument({ size: 'LETTER', margin: 50 });
const stream = fs.createWriteStream(outPath);

doc.pipe(stream);

doc.fontSize(18).font('Helvetica-Bold').text('Alexandra Chen', { continued: false });
doc.fontSize(11).font('Helvetica').text('San Francisco, CA | (415) 555-0147 | alexandra.chen@email.com | linkedin.com/in/alexandrachen', { continued: false });
doc.moveDown(0.5);

doc.fontSize(12).font('Helvetica-Bold').text('PROFESSIONAL SUMMARY', { continued: false });
doc.fontSize(10).font('Helvetica').text('Full-stack software engineer with 7 years of experience designing and delivering scalable web applications. Expertise in JavaScript, React, Node.js, and cloud technologies (AWS, GCP). Led cross-functional teams and mentored junior developers. Passionate about clean code and user experience.', { continued: false });
doc.moveDown(0.5);

doc.fontSize(12).font('Helvetica-Bold').text('CORE COMPETENCIES', { continued: false });
doc.fontSize(10).font('Helvetica').text('JavaScript (ES6+), TypeScript, React, React Native, Node.js, Express, MongoDB, PostgreSQL, REST APIs, GraphQL, Docker, Kubernetes, AWS (EC2, S3, Lambda), GCP, Git, CI/CD (GitHub Actions, Jenkins), Agile/Scrum, System Design, Problem Solving', { continued: false });
doc.moveDown(0.5);

doc.fontSize(12).font('Helvetica-Bold').text('PROFESSIONAL EXPERIENCE', { continued: false });
doc.moveDown(0.3);

doc.fontSize(11).font('Helvetica-Bold').text('Senior Software Engineer | TechCore Solutions | 2022 - Present', { continued: false });
doc.fontSize(10).font('Helvetica').text('• Led development of microservices architecture serving 500K+ daily users; improved system latency by 40%\n• Architected and deployed React-based admin dashboard reducing operational overhead by 25%\n• Mentored 5 junior engineers; established best practices for code reviews and testing\n• Implemented comprehensive monitoring and alerting systems using Prometheus and Grafana', { continued: false });
doc.moveDown(0.3);

doc.fontSize(11).font('Helvetica-Bold').text('Full-Stack Engineer | WebVenture Inc | 2019 - 2022', { continued: false });
doc.fontSize(10).font('Helvetica').text('• Developed full-stack features for SaaS platform supporting 50+ enterprise clients\n• Built and maintained REST APIs serving 10M+ requests monthly\n• Reduced database query times by 60% through optimization and indexing\n• Led migration of legacy monolith to containerized microservices using Docker and Kubernetes', { continued: false });
doc.moveDown(0.3);

doc.fontSize(11).font('Helvetica-Bold').text('Junior Developer | StartupXYZ | 2019 - 2020', { continued: false });
doc.fontSize(10).font('Helvetica').text('• Built frontend features using React and Vue.js\n• Contributed to backend API development with Node.js and Express\n• Implemented unit and integration tests improving coverage to 85%', { continued: false });
doc.moveDown(0.5);

doc.fontSize(12).font('Helvetica-Bold').text('EDUCATION', { continued: false });
doc.moveDown(0.3);
doc.fontSize(11).font('Helvetica-Bold').text('Bachelor of Science in Computer Science', { continued: false });
doc.fontSize(10).font('Helvetica').text('University of California, Berkeley | Graduated May 2019\nGPA: 3.8/4.0 | Dean\'s List all semesters', { continued: false });
doc.moveDown(0.5);

doc.fontSize(12).font('Helvetica-Bold').text('CERTIFICATIONS', { continued: false });
doc.moveDown(0.2);
doc.fontSize(10).font('Helvetica').text('• AWS Certified Solutions Architect (2023)\n• Google Cloud Professional Cloud Architect (2022)', { continued: false });

doc.end();

stream.on('finish', () => {
  console.log('Real resume PDF written to', outPath);
});
stream.on('error', (err) => {
  console.error('Error writing resume PDF:', err);
});
