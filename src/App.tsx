import React, { useState } from 'react';
import { ImageUploadScreen } from './components/ImageUploadScreen';
import { EditingScreen } from './components/EditingScreen';
import { generatePDF } from './components/PDFGenerator';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';


interface ImageFile {
  id: string;
  file: File;
  url: string;
}

interface ImageWithCaption extends ImageFile {
  caption: string;
}

type Screen = 'upload' | 'edit';


const App: React.FC = () => {
    const [currentScreen, setCurrentScreen] = useState<Screen>('upload');
    const [images, setImages] = useState<ImageFile[]>([]);

    const handleImagesChange = (newImages: ImageFile[]) => {
        setImages(newImages);
    };

    const handleProceedToEdit = () => {
    if (images.length === 0) {
      toast.error('Please upload at least one image before proceeding.');
      return;
    }
    setCurrentScreen('edit');
  };


    const handleBackToUpload = () => {
        setCurrentScreen('upload');
    };

    const handleDownloadPDF = async (imagesWithCaptions: ImageWithCaption[]) => {
        try {
        toast.loading('Generating PDF...', { id: 'pdf-generation' });
        await generatePDF(imagesWithCaptions);
        toast.success('PDF downloaded successfully!', { id: 'pdf-generation' });
        } catch (error) {
        console.error('Error generating PDF:', error);
        toast.error('Failed to generate PDF. Please try again.', { id: 'pdf-generation' });
        }
    };

    return (
        <div style={{ maxWidth: 500, margin: '2rem auto', textAlign: 'center' }}>
      {currentScreen === 'upload' ? (
        <ImageUploadScreen
          images={images}
          onImagesChange={handleImagesChange}
          onProceedToEdit={handleProceedToEdit}
        />
      ) : (
        <EditingScreen
          images={images}
          onBack={handleBackToUpload}
          onDownloadPDF={handleDownloadPDF}
        />
      )}
      <Toaster />
        </div>
    );
};

export default App;