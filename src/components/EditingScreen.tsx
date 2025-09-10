import React, { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ArrowLeft,
} from "lucide-react";

interface ImageFile {
  id: string;
  file: File;
  url: string;
}

interface ImageWithCaption extends ImageFile {
  caption: string;
}

interface EditingScreenProps {
  images: ImageFile[];
  onBack: () => void;
  onDownloadPDF: (
    imagesWithCaptions: ImageWithCaption[],
  ) => void;
}

export const EditingScreen: React.FC<EditingScreenProps> = ({
  images,
  onBack,
  onDownloadPDF,
}) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [captions, setCaptions] = useState<
    Record<string, string>
  >({});

  const updateCaption = (imageId: string, caption: string) => {
    setCaptions((prev) => ({
      ...prev,
      [imageId]: caption,
    }));
  };

  const handlePrevious = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) =>
      Math.min(images.length - 1, prev + 1),
    );
  };

  const handleDownload = () => {
    const imagesWithCaptions: ImageWithCaption[] = images.map(
      (image) => ({
        ...image,
        caption: captions[image.id] || "",
      }),
    );
    onDownloadPDF(imagesWithCaptions);
  };

  if (images.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center">
        <p>
          No images to edit. Please go back and upload some
          images first.
        </p>
        <Button onClick={onBack} className="mt-4">
          Back to Upload
        </Button>
      </div>
    );
  }

  const currentImage = images[currentPage];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-8 py-4 flex justify-between items-center">
          <Button
            variant="ghost"
            onClick={onBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Upload
          </Button>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              Page {currentPage + 1} of {images.length}
            </span>
            <Button
              onClick={handleDownload}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-8">
        {/* A4 Preview */}
        <Card
          className="mx-auto mb-8 bg-white shadow-lg"
          style={{
            width: "210mm",
            minHeight: "297mm",
            maxWidth: "100%",
            aspectRatio: "210/297",
          }}
        >
          <div className="p-12 h-full flex flex-col">
            {/* Image Container */}
            <div className="flex items-center justify-center mb-8">
              <img
                src={currentImage.url}
                alt={`Page ${currentPage + 1}`}
                className="max-w-full object-contain rounded-lg shadow-sm"
                style={{ maxHeight: "60%" }}
              />
              <div className="mt-auto">
              <Input
                placeholder="Add a caption for this image..."
                value={captions[currentImage.id] || ""}
                onChange={(e) =>
                  updateCaption(
                    currentImage.id,
                    e.target.value,
                  )
                }
                className="w-full max-w-full text-center border-none bg-transparent text-lg placeholder:text-muted-foreground/50 focus-visible:ring-0 focus-visible:ring-offset-0 px-0"
              />
              </div>
            </div>
          </div>
        </Card>

        {/* Navigation */}
        <div className="flex justify-center items-center gap-6">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrevious}
            disabled={currentPage === 0}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <div className="flex items-center gap-2">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPage(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentPage
                    ? "bg-primary"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={handleNext}
            disabled={currentPage === images.length - 1}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};