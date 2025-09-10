import React, { useCallback, useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Upload, X, ArrowRight } from 'lucide-react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

interface ImageFile {
  id: string;
  file: File;
  url: string;
}

interface ImageUploadScreenProps {
  images: ImageFile[];
  onImagesChange: (images: ImageFile[]) => void;
  onProceedToEdit: () => void;
}

const DraggableImage: React.FC<{
  image: ImageFile;
  index: number;
  moveImage: (dragIndex: number, dropIndex: number) => void;
  onDelete: (id: string) => void;
}> = ({ image, index, moveImage, onDelete }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'image',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'image',
    hover: (item: { index: number }) => {
      if (item.index !== index) {
        moveImage(item.index, index);
        item.index = index;
      }
    },
  });

  return (
    <div
      ref={(node) => drag(drop(node))}
      className={`relative group cursor-move ${isDragging ? 'opacity-50' : ''}`}
    >
      <Card className="overflow-hidden">
        <img
          src={image.url}
          alt={`Upload ${index + 1}`}
          className="w-full h-32 object-cover"
        />
      </Card>
      <button
        onClick={() => onDelete(image.id)}
        className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export const ImageUploadScreen: React.FC<ImageUploadScreenProps> = ({
  images,
  onImagesChange,
  onProceedToEdit,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileUpload = useCallback((files: FileList) => {
    const newImages: ImageFile[] = [];
    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        const id = Math.random().toString(36).substr(2, 9);
        newImages.push({
          id,
          file,
          url: URL.createObjectURL(file),
        });
      }
    });
    onImagesChange([...images, ...newImages]);
  }, [images, onImagesChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files) {
      handleFileUpload(e.dataTransfer.files);
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const moveImage = useCallback((dragIndex: number, dropIndex: number) => {
    const newImages = [...images];
    const draggedImage = newImages[dragIndex];
    newImages.splice(dragIndex, 1);
    newImages.splice(dropIndex, 0, draggedImage);
    onImagesChange(newImages);
  }, [images, onImagesChange]);

  const deleteImage = useCallback((id: string) => {
    const newImages = images.filter(img => img.id !== id);
    onImagesChange(newImages);
  }, [images, onImagesChange]);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="max-w-6xl mx-auto p-8">
        <div className="text-center mb-8">
          <h1 className="mb-4">Create Your Photo Booklet</h1>
          <p className="text-muted-foreground">
            Upload your images and arrange them in the order you'd like them to appear in your booklet.
          </p>
        </div>

        {/* Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-12 text-center mb-8 transition-colors ${
            isDragOver 
              ? 'border-primary bg-primary/5' 
              : 'border-border hover:border-primary/50'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="mb-2">Drop images here or click to upload</h3>
          <p className="text-muted-foreground mb-4">
            Supports JPG, PNG, and other image formats
          </p>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
            className="hidden"
            id="file-upload"
          />
          <Button asChild variant="outline">
            <label htmlFor="file-upload" className="cursor-pointer">
              Choose Files
            </label>
          </Button>
        </div>

        {/* Images Grid */}
        {images.length > 0 && (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2>Your Images ({images.length})</h2>
              <Button onClick={onProceedToEdit} className="flex items-center gap-2">
                Continue to Edit <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {images.map((image, index) => (
                <DraggableImage
                  key={image.id}
                  image={image}
                  index={index}
                  moveImage={moveImage}
                  onDelete={deleteImage}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </DndProvider>
  );
};