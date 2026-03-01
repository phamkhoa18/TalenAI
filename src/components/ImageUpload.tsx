"use client";

import { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ImageUploadProps {
  onUpload: (file: File) => Promise<void> | void;
  currentImage?: string;
  label?: string;
  maxSize?: number; // in MB
  accept?: string;
  disabled?: boolean;
}

export default function ImageUpload({
  onUpload,
  currentImage,
  label = "Upload ảnh",
  maxSize = 5,
  accept = "image/*",
  disabled = false,
}: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(currentImage || null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`File quá lớn. Kích thước tối đa: ${maxSize}MB`);
      return;
    }

    // Validate file type
    if (accept && accept.includes('pdf')) {
      // Allow PDF if accept includes pdf
      if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
        setError('Chỉ chấp nhận file ảnh hoặc PDF');
        return;
      }
    } else {
      // Only images if no PDF in accept
      if (!file.type.startsWith('image/')) {
        setError('Chỉ chấp nhận file ảnh');
        return;
      }
    }

    setError(null);
    setUploading(true);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    try {
      await onUpload(file);
      // Preview will be set by parent component if needed
    } catch (err) {
      setError('Lỗi upload');
      setPreview(currentImage || null);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      
      {preview ? (
        <Card>
          <CardContent className="p-4">
            <div className="relative inline-block">
              {preview.endsWith('.pdf') || preview.includes('application/pdf') ? (
                <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">PDF File</p>
                    <a href={preview} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-sm hover:underline">
                      Xem file
                    </a>
                  </div>
                </div>
              ) : (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-lg"
                />
              )}
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2"
                onClick={handleRemove}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-8">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-600 mb-4">
                Kéo thả ảnh vào đây hoặc click để chọn
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || disabled}
              >
                <Upload className="h-4 w-4 mr-2" />
                {uploading ? 'Đang upload...' : 'Chọn file'}
              </Button>
              <p className="text-xs text-gray-500 mt-2">
                {accept?.includes('pdf') ? 'PNG, JPG, PDF tối đa' : 'PNG, JPG, GIF tối đa'} {maxSize}MB
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileSelect}
        className="hidden"
        disabled={uploading || disabled}
      />

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}







