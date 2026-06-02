import { config } from '@/app/api/describe/config'

const {
  MIN_WH,
  MAX_UPLOAD_MB,
  MAX_LONG_EDGE,
  OUTPUT_TYPE,
  OUTPUT_QUALITY,
  ALLOWED_TYPES,
} = config

type ImageDimensions = {
  width: number
  height: number
}

export const revokePreviewUrl = (url: string | null) => {
  if (url?.startsWith('blob:')) {
    URL.revokeObjectURL(url)
  }
}

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message
  }
  return 'An unknown error occurred. Please try again later.'
}

export const getImageDimensions = (file: File): Promise<ImageDimensions> =>
  new Promise<ImageDimensions>((resolve, reject) => {
    const img = new window.Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      resolve({ width: img.width, height: img.height })
      URL.revokeObjectURL(url)
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to read image dimensions.'))
    }

    img.src = url
  })

const loadImageElement = (file: File): Promise<HTMLImageElement> =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to load image.'))
    }

    img.src = url
  })

export const validateFile = async (file: File) => {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Please upload a JPEG, PNG, WebP, or GIF image.')
  }

  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    throw new Error(`Please upload an image up to ${MAX_UPLOAD_MB} MB.`)
  }

  const { width, height } = await getImageDimensions(file)

  if (width < MIN_WH || height < MIN_WH) {
    throw new Error(
      `Please upload an image at least ${MIN_WH}px wide and ${MIN_WH}px high.`
    )
  }
}

export const resizeImageFile = async (file: File): Promise<File> => {
  const image = await loadImageElement(file)

  const { width, height } = image

  const longestEdge = Math.max(width, height)

  if (longestEdge <= MAX_LONG_EDGE) {
    return file
  }

  const scale = MAX_LONG_EDGE / longestEdge
  const targetWidth = Math.round(width * scale)
  const targetHeight = Math.round(height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Failed to create canvas context.')
  }

  context.drawImage(image, 0, 0, targetWidth, targetHeight)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (!result) {
          reject(new Error('Failed to convert resized image.'))
          return
        }

        resolve(result)
      },
      OUTPUT_TYPE,
      OUTPUT_QUALITY
    )
  })

  const extension = OUTPUT_TYPE === 'image/webp' ? 'webp' : 'jpg'
  const baseName = file.name.replace(/\.[^.]+$/, '')

  return new File([blob], `${baseName}.${extension}`, {
    type: OUTPUT_TYPE,
    lastModified: Date.now(),
  })
}
