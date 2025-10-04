import fs from "fs";
import { PDFDocument } from "pdf-lib";

async function mergePDFs(pdfPath1, pdfPath2, outputPath) {
  // Load both PDF files
  const pdf1Bytes = fs.readFileSync(pdfPath1);
  const pdf2Bytes = fs.readFileSync(pdfPath2);

  // Create a new PDF document
  const mergedPdf = await PDFDocument.create();

  // Load existing PDFs
  const pdf1 = await PDFDocument.load(pdf1Bytes);
  const pdf2 = await PDFDocument.load(pdf2Bytes);

  // Copy all pages from pdf1
  const pdf1Pages = await mergedPdf.copyPages(pdf1, pdf1.getPageIndices());
  pdf1Pages.forEach((page) => mergedPdf.addPage(page));

  // Copy all pages from pdf2
  const pdf2Pages = await mergedPdf.copyPages(pdf2, pdf2.getPageIndices());
  pdf2Pages.forEach((page) => mergedPdf.addPage(page));

  // Save the merged PDF
  const mergedPdfBytes = await mergedPdf.save();
  fs.writeFileSync(outputPath, mergedPdfBytes);

  console.log(`✅ PDFs merged successfully into: ${outputPath}`);
}

// Example usage
mergePDFs(
  "D:\\Final\\Web Scalability for Startup Engineers.pdf",
  "D:\\Final\\Designing Data-Intensive Applications The Big Ideas Behind Reliable, Scalable, and Maintainable Systems by Martin Kleppmann (z-lib.org)_copy.pdf",
  "merged.pdf"
);
