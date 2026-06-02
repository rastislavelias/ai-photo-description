'use client'
import clsx from 'clsx'
import { ImageIcon } from 'lucide-react'

import { config } from '@/app/api/describe/config'
import { Disclaimer } from '@/components/disclaimer'

const { MAX_UPLOAD_MB, ALLOWED_TYPES } = config

type UploadDropzoneProps = {
  dragging: boolean
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void
  onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
  fileInputRef: React.RefObject<HTMLInputElement | null>
}

export function UploadDropzone({
  dragging,
  onDragOver,
  onDragLeave,
  onDrop,
  onFileChange,
  fileInputRef,
}: UploadDropzoneProps) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center gap-5 rounded-xl border-3 border-dashed px-6 py-10 pb-6',
        dragging ? 'border-indigo-600' : 'border-zinc-950'
      )}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div className="text-center">
        <ImageIcon className="mx-auto" />
        <div className="mt-4 flex text-sm/6">
          <label
            htmlFor="file-upload"
            className="relative mx-auto cursor-pointer rounded-md bg-transparent font-semibold text-indigo-600 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-indigo-600 hover:text-indigo-500"
          >
            <span className="hidden md:block">Upload a file</span>
            <span className="block md:hidden">Click to upload</span>
            <input
              accept={ALLOWED_TYPES.join(',')}
              className="sr-only"
              id="file-upload"
              name="file-upload"
              onChange={onFileChange}
              ref={fileInputRef}
              required
              type="file"
            />
          </label>
          <p className="hidden pl-1 md:block">or drag and drop</p>
        </div>
        <p className="text-xs/5">PNG, JPG, WebP, GIF up to {MAX_UPLOAD_MB}MB</p>
      </div>
      <Disclaimer />
    </div>
  )
}
