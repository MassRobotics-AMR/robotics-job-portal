const { PrismaClient } = require('@prisma/client');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function generatePdfs() {
  const candidates = await prisma.candidateProfile.findMany({
    where: {
      resumeFilePath: { not: null }
    }
  });

  console.log(`Found ${candidates.length} candidates with resumes`);

  for (const candidate of candidates) {
    const oldPath = candidate.resumeFilePath;
    const pdfFileName = candidate.resumeFilePath.replace('.txt', '.pdf');
    const pdfPath = pdfFileName;

    // Read the text content
    let textContent = '';
    if (fs.existsSync(oldPath)) {
      textContent = fs.readFileSync(oldPath, 'utf-8');
    } else {
      textContent = candidate.resumeExtractedText || `Resume for ${candidate.firstName} ${candidate.lastName}`;
    }

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });
    const writeStream = fs.createWriteStream(pdfPath);
    doc.pipe(writeStream);

    // Header with name
    doc.fontSize(24).font('Helvetica-Bold').text(`${candidate.firstName} ${candidate.lastName}`, { align: 'center' });
    doc.moveDown(0.5);

    // Contact line
    doc.fontSize(11).font('Helvetica').fillColor('#666666')
      .text(`${candidate.preferredLocation || 'Location Flexible'} | ${candidate.workMode || 'Any Work Mode'} | ${candidate.positionType === 'FULLTIME' ? 'Full-Time' : 'Internship'}`, { align: 'center' });
    doc.moveDown(1);

    // Horizontal line
    doc.strokeColor('#cccccc').lineWidth(1)
      .moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke();
    doc.moveDown(1);

    // Parse and format the resume content
    const lines = textContent.split('\n');
    let currentSection = '';

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine) {
        doc.moveDown(0.3);
        continue;
      }

      // Check if it's a section header (all caps or ends with colon)
      if (trimmedLine.match(/^[A-Z\s]+:?$/) || trimmedLine.match(/^(SUMMARY|EXPERIENCE|EDUCATION|SKILLS|PROJECTS|CERTIFICATIONS|OBJECTIVE):?$/i)) {
        doc.moveDown(0.5);
        doc.fontSize(14).font('Helvetica-Bold').fillColor('#1a1a1a').text(trimmedLine.replace(/:$/, ''));
        doc.strokeColor('#2563eb').lineWidth(2)
          .moveTo(50, doc.y + 2).lineTo(150, doc.y + 2).stroke();
        doc.moveDown(0.5);
        currentSection = trimmedLine;
      } else if (trimmedLine.startsWith('-') || trimmedLine.startsWith('•')) {
        // Bullet point
        doc.fontSize(11).font('Helvetica').fillColor('#333333')
          .text(trimmedLine, { indent: 15 });
      } else {
        // Regular text
        doc.fontSize(11).font('Helvetica').fillColor('#333333').text(trimmedLine);
      }
    }

    doc.end();

    await new Promise((resolve) => writeStream.on('finish', resolve));

    // Update database with new PDF path
    await prisma.candidateProfile.update({
      where: { id: candidate.id },
      data: {
        resumeFilePath: pdfFileName,
        resumeOriginalName: `${candidate.firstName}_${candidate.lastName}_Resume.pdf`
      }
    });

    console.log(`Generated PDF for ${candidate.firstName} ${candidate.lastName}`);

    // Delete old txt file
    if (fs.existsSync(oldPath) && oldPath.endsWith('.txt')) {
      fs.unlinkSync(oldPath);
    }
  }

  console.log('Done generating PDFs!');
  await prisma.$disconnect();
}

generatePdfs().catch(console.error);
