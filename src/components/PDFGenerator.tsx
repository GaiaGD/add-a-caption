import jsPDF from 'jspdf';

interface ImageWithCaption {
  id: string;
  file: File;
  url: string;
  caption: string;
}

export const generatePDF = async (images: ImageWithCaption[]): Promise<void> => {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210; // A4 width in mm
  const pageHeight = 297; // A4 height in mm
  const margin = 20;
  const imageMaxWidth = pageWidth - (2 * margin);
  const imageMaxHeight = pageHeight - (2 * margin) - 30; // Reserve space for caption

  for (let i = 0; i < images.length; i++) {
    const image = images[i];
    
    if (i > 0) {
      pdf.addPage();
    }

    try {
      // Create a canvas to get image dimensions
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = image.url;
      });

      // Calculate dimensions to fit within the page while maintaining aspect ratio
      const aspectRatio = img.width / img.height;
      let finalWidth = imageMaxWidth;
      let finalHeight = finalWidth / aspectRatio;

      if (finalHeight > imageMaxHeight) {
        finalHeight = imageMaxHeight;
        finalWidth = finalHeight * aspectRatio;
      }

      // Center the image horizontally
      const x = (pageWidth - finalWidth) / 2;
      const y = margin;

      // Add the image to PDF
      pdf.addImage(image.url, 'JPEG', x, y, finalWidth, finalHeight);

      // Add caption if it exists
      if (image.caption.trim()) {
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        
        const captionY = y + finalHeight + 15;
        const lines = pdf.splitTextToSize(image.caption, imageMaxWidth);
        
        // Center the caption
        lines.forEach((line: string, lineIndex: number) => {
          const lineWidth = pdf.getTextWidth(line);
          const lineX = (pageWidth - lineWidth) / 2;
          pdf.text(line, lineX, captionY + (lineIndex * 7));
        });
      }
    } catch (error) {
      console.error(`Error processing image ${i + 1}:`, error);
      // Add a placeholder or error message
      pdf.setFontSize(14);
      pdf.text(`Error loading image ${i + 1}`, pageWidth / 2, pageHeight / 2, { align: 'center' });
    }
  }

  // Generate filename with timestamp
  const timestamp = new Date().toISOString().slice(0, 16).replace(/[:.]/g, '-');
  const filename = `photo-booklet-${timestamp}.pdf`;

  // Download the PDF
  pdf.save(filename);
};