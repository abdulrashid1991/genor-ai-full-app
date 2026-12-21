import { forwardRef, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import { Upload, X, File as FileIcon } from "lucide-react";
import {
  fileUploadContainerVariants,
  fileUploadContentVariants,
  filePreviewVariants,
  fileItemVariants,
} from "./file-upload.variants";
import type { FileUploadProps } from "./file-upload.types";

export const FileUpload = forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      accept,
      multiple = false,
      maxSize,
      maxFiles,
      onChange,
      value = [],
      disabled = false,
      showPreview = true,
      uploadText,
      error,
      className,
      ...props
    },
    ref
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragActive, setDragActive] = useState(false);
    const [files, setFiles] = useState<File[]>(value);

    const handleFiles = (newFiles: FileList | null) => {
      if (!newFiles || disabled) return;

      let fileArray = Array.from(newFiles);

      // Validate file size
      if (maxSize) {
        fileArray = fileArray.filter((file) => {
          if (file.size > maxSize) {
            console.warn(`File ${file.name} exceeds maximum size`);
            return false;
          }
          return true;
        });
      }

      // Validate file count
      if (maxFiles) {
        const totalFiles = files.length + fileArray.length;
        if (totalFiles > maxFiles) {
          fileArray = fileArray.slice(0, maxFiles - files.length);
        }
      }

      const updatedFiles = multiple ? [...files, ...fileArray] : fileArray;
      setFiles(updatedFiles);
      onChange?.(updatedFiles);
    };

    const handleDrag = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled) return;

      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true);
      } else if (e.type === "dragleave") {
        setDragActive(false);
      }
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (disabled) return;

      handleFiles(e.dataTransfer.files);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFiles(e.target.files);
    };

    const handleRemove = (index: number) => {
      const updatedFiles = files.filter((_, i) => i !== index);
      setFiles(updatedFiles);
      onChange?.(updatedFiles);
    };

    const formatFileSize = (bytes: number) => {
      if (bytes === 0) return "0 Bytes";
      const k = 1024;
      const sizes = ["Bytes", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
    };

    return (
      <div ref={ref} {...props}>
        <div
          className={twMerge(
            fileUploadContainerVariants({ disabled, error: !!error, dragActive }),
            className
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => !disabled && inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={handleChange}
            disabled={disabled}
            className="hidden"
          />
          <div className={fileUploadContentVariants()}>
            <Upload className="w-10 h-10 text-muted-foreground" />
            <div>
              {uploadText || (
                <>
                  <p className="text-sm font-medium text-foreground">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {accept || "Any file type"}
                    {maxSize && ` (max ${formatFileSize(maxSize)})`}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-error mt-2">{error}</p>}

        {showPreview && files.length > 0 && (
          <div className={filePreviewVariants()}>
            {files.map((file, index) => (
              <div key={index} className={fileItemVariants()}>
                <FileIcon className="w-5 h-5 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(index);
                  }}
                  className="p-1 hover:bg-background rounded-md transition-colors"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
);

FileUpload.displayName = "FileUpload";
