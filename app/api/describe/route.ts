import { NextResponse } from 'next/server'
import { imageSize } from 'image-size'
import OpenAI from 'openai'

import { config } from './config'
import type {
  DescribeErrorCode,
  DescribeErrorResponse,
  DescribeResponse,
  DescribeSuccessResponse,
} from '@/lib/describe-types'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
const { ALLOWED_TYPES, MAX_UPLOAD_MB, MAX_LONG_EDGE } = config

export async function POST(
  request: Request
): Promise<NextResponse<DescribeResponse>> {
  try {
    const contentType = request.headers.get('content-type') ?? ''

    if (!contentType.includes('multipart/form-data')) {
      throw new DescribeError({
        code: 'INVALID_CONTENT_TYPE',
        statusCode: 400,
        message: 'Expected multipart/form-data',
      })
    }

    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      throw new DescribeError({
        code: 'FILE_MISSING',
        message: 'No file provided',
        statusCode: 400,
      })
    }

    await validateFile(file)

    const base64 = await fileToBase64(file)

    await rejectIfFlagged(base64)

    const result = await describeImage(base64)

    // Example response
    return NextResponse.json(result, { status: 200 })
  } catch (error: unknown) {
    console.error('Error describing image:', error)
    return handleError(error)
  }
}

async function validateFile(file: File): Promise<void> {
  const maxBytes = MAX_UPLOAD_MB * 1024 * 1024

  if (file.size === 0) {
    throw new DescribeError({
      code: 'EMPTY_FILE',
      message: 'Uploaded file is empty.',
      statusCode: 400,
    })
  }

  if (file.size > maxBytes) {
    throw new DescribeError({
      code: 'FILE_TOO_LARGE',
      message: `Please upload an image up to ${MAX_UPLOAD_MB} MB.`,
      statusCode: 400,
    })
  }

  if (!ALLOWED_TYPES.includes(file.type as (typeof ALLOWED_TYPES)[number])) {
    throw new DescribeError({
      code: 'INVALID_FILE_TYPE',
      message: 'Unsupported image type.',
      statusCode: 400,
    })
  }

  let width: number
  let height: number

  try {
    const dimensions = await getImageDimensions(file)
    width = dimensions.width
    height = dimensions.height
  } catch {
    throw new DescribeError({
      code: 'INVALID_IMAGE_DIMENSIONS',
      message: 'Failed to read image dimensions.',
      statusCode: 400,
    })
  }

  if (width < 1 || height < 1) {
    throw new DescribeError({
      code: 'INVALID_IMAGE_DIMENSIONS',
      message: 'Invalid image dimensions.',
      statusCode: 400,
    })
  }

  if (Math.max(width, height) > MAX_LONG_EDGE) {
    throw new DescribeError({
      code: 'IMAGE_TOO_LARGE',
      message: `Image is too large. Maximum long edge is ${MAX_LONG_EDGE}px.`,
      statusCode: 400,
    })
  }
}

async function rejectIfFlagged(base64Image: string): Promise<void> {
  try {
    const res = await openai.moderations.create({
      model: 'omni-moderation-latest',
      input: [{ type: 'image_url', image_url: { url: base64Image } }],
    })

    const result = res.results[0]

    if (!result) {
      throw new DescribeError({
        code: 'MODERATION_FAILED',
        message: 'Failed to moderate image.',
        statusCode: 502,
      })
    }

    if (result.flagged) {
      throw new DescribeError({
        code: 'UNPROCESSABLE_CONTENT',
        message: 'Image contains prohibited content.',
        statusCode: 422,
      })
    }
  } catch (error: unknown) {
    if (error instanceof DescribeError) {
      throw error
    }

    throw new DescribeError({
      code: 'MODERATION_FAILED',
      message: 'Failed to moderate image.',
      statusCode: 502,
    })
  }
}

async function describeImage(base64: string): Promise<DescribeSuccessResponse> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Describe this image. Return a short factual description and 3 to 6 short tags.',
            },
            {
              type: 'image_url',
              image_url: {
                url: base64,
              },
            },
          ],
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'image_description',
          strict: true,
          schema: {
            type: 'object',
            additionalProperties: false,
            properties: {
              description: {
                type: 'string',
                minLength: 10,
              },
              tags: {
                type: 'array',
                minItems: 3,
                maxItems: 6,
                items: {
                  type: 'string',
                  minLength: 2,
                },
              },
            },
            required: ['description', 'tags'],
          },
        },
      },
    })

    const content = response.choices[0]?.message?.content

    if (!content) {
      throw new DescribeError({
        code: 'INVALID_MODEL_RESPONSE',
        message: 'AI returned an empty response.',
        statusCode: 502,
      })
    }

    const parsed = JSON.parse(content) as DescribeSuccessResponse

    if (
      typeof parsed.description !== 'string' ||
      !Array.isArray(parsed.tags) ||
      parsed.tags.some((tag) => typeof tag !== 'string')
    ) {
      throw new DescribeError({
        code: 'INVALID_MODEL_RESPONSE',
        message: 'AI returned an invalid response.',
        statusCode: 502,
      })
    }

    return {
      description: parsed.description.trim(),
      tags: parsed.tags.map((tag) => tag.trim().toLowerCase()),
    }
  } catch (error: unknown) {
    if (error instanceof DescribeError) {
      throw error
    }

    throw new DescribeError({
      code: 'OPENAI_FAILED',
      message: 'Failed to generate image description.',
      statusCode: 502,
    })
  }
}

async function fileToBase64(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  return `data:${file.type};base64,${buffer.toString('base64')}`
}

type DescribeErrorOptions = {
  code?: DescribeErrorCode
  message: string
  statusCode?: number
}

class DescribeError extends Error {
  public readonly statusCode: number
  public readonly code: DescribeErrorCode

  constructor({
    code = 'INTERNAL_SERVER_ERROR',
    message,
    statusCode = 500,
  }: DescribeErrorOptions) {
    super(message)
    this.code = code
    this.name = 'DescribeError'
    this.statusCode = statusCode
  }
}

function handleError(error: unknown): NextResponse<DescribeErrorResponse> {
  if (error instanceof DescribeError) {
    return NextResponse.json(
      { code: error.code, error: error.message },
      { status: error.statusCode }
    )
  }

  return NextResponse.json(
    {
      code: 'INTERNAL_SERVER_ERROR',
      error: 'An internal server error occurred. Please try again later.',
    },
    { status: 500 }
  )
}

type ImageDimensions = {
  width: number
  height: number
}

const getImageDimensions = async (file: File): Promise<ImageDimensions> => {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  const dimensions = imageSize(buffer)

  if (!dimensions.width || !dimensions.height) {
    throw new Error('Failed to read image dimensions.')
  }

  return {
    width: dimensions.width,
    height: dimensions.height,
  }
}
