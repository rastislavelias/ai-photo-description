'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import {
  validateFile,
  resizeImageFile,
  revokePreviewUrl,
  getErrorMessage,
} from '@/lib/image-client'

import { ErrorAlert } from '@/components/error-alert'
import { UploadDropzone } from '@/components/upload-dropzone'
import { DescriptionResult } from '@/components/description-result'

import type { DescribeResponse } from '@/lib/describe-types'
export type State = 'idle' | 'loading' | 'success' | 'error'

export default function Form() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [description, setDescription] = useState<string | null>(null)
  const [tags, setTags] = useState<string[] | null>(null)
  const [state, setState] = useState<State>('idle')
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // File processing triggers

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0]
    if (!file) return

    await processFile(file)
  }

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)

    const file = e.dataTransfer.files?.[0]
    if (!file) return

    await processFile(file)
  }

  // Processing logic

  const processFile = async (file: File) => {
    try {
      await validateFile(file)

      const processedFile = await resizeImageFile(file)

      setError(null)
      setDescription(null)
      setTags(null)
      setState('idle')
      setFile(processedFile)
      updatePreview(processedFile)
    } catch (error: unknown) {
      setState('error')
      setError(getErrorMessage(error))
    }
  }

  const updatePreview = (file: File) => {
    setPreview((currentPreview) => {
      revokePreviewUrl(currentPreview)
      return URL.createObjectURL(file)
    })
  }

  const handleSubmit = async (selectedFile: File) => {
    setState('loading')
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const res = await fetch('/api/describe', {
        method: 'POST',
        body: formData,
      })

      const data = (await res.json()) as DescribeResponse

      if (!res.ok) {
        console.log({ data })
        const message =
          'error' in data
            ? data.error
            : 'An unknown error occurred. Please try again later.'

        clearResult()
        setState('error')
        setError(message)
        return
      }

      if (!('description' in data && 'tags' in data)) {
        clearResult()
        setState('error')
        setError('The server returned an invalid response.')
        return
      }

      setDescription(data.description)
      setTags(data.tags)
      setState('success')
    } catch (error) {
      clearResult()
      setState('error')
      setError('Network error. Please try again.')
    }
  }

  const handleReset = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    clearResult()
    setState('idle')
    setError(null)
  }

  const closeError = () => {
    setError(null)

    if (state === 'error') {
      setState('idle')
    }
  }

  const clearResult = () => {
    revokePreviewUrl(preview)
    setFile(null)
    setPreview(null)
    setDescription(null)
    setTags(null)
  }

  // Drag and drop handlers

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
  }

  useEffect(() => {
    if (!file) return

    void handleSubmit(file)
  }, [file])

  useEffect(() => {
    return () => {
      revokePreviewUrl(preview)
    }
  }, [preview])

  const hasPreview = Boolean(preview)

  return (
    <motion.form layout="position">
      <AnimatePresence initial={false} mode="sync">
        {!hasPreview && (
          <motion.div
            animate={{
              opacity: 1,
              height: 'auto',
              transition: { opacity: { delay: 0.2 } },
            }}
            className="space-y-4"
            exit={{ opacity: 0, height: 0 }}
            initial={{ opacity: 0, height: 0 }}
            key="upload"
          >
            <label htmlFor="cover-photo" className="sr-only">
              Photo to describe
            </label>
            <UploadDropzone
              dragging={dragging}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onFileChange={handleFileChange}
              fileInputRef={fileInputRef}
            />
          </motion.div>
        )}
        {preview && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, height: 0 }}
            animate={{
              opacity: 1,
              height: 'auto',
              transition: { opacity: { delay: 0.2 } },
            }}
            exit={{ opacity: 0, height: 0 }}
          >
            <DescriptionResult
              preview={preview}
              state={state}
              description={description}
              tags={tags}
              onReset={handleReset}
            />
          </motion.div>
        )}
        {error && <ErrorAlert error={error} closeError={closeError} />}
      </AnimatePresence>
    </motion.form>
  )
}
