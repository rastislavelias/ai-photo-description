export type DescribeErrorCode =
  | 'BAD_REQUEST'
  | 'EMPTY_FILE'
  | 'FILE_MISSING'
  | 'FILE_TOO_LARGE'
  | 'IMAGE_TOO_LARGE'
  | 'INTERNAL_SERVER_ERROR'
  | 'INVALID_CONTENT_TYPE'
  | 'INVALID_FILE_TYPE'
  | 'INVALID_IMAGE_DIMENSIONS'
  | 'INVALID_MODEL_RESPONSE'
  | 'MODERATION_FAILED'
  | 'OPENAI_FAILED'
  | 'UNKNOWN_ERROR'
  | 'UNPROCESSABLE_CONTENT'

export type DescribeErrorResponse = {
  code: DescribeErrorCode
  error: string
}

export type DescribeSuccessResponse = {
  description: string
  tags: string[]
}

export type DescribeResponse = DescribeSuccessResponse | DescribeErrorResponse
