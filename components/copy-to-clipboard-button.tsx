'use client'
import { useEffect, useState } from 'react'
import { CheckIcon, CopyIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip'

export function CopyToClipboardButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (copied) {
      setTimeout(() => setCopied(false), 2000)
    }
  }, [copied])

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          onClick={() => {
            navigator.clipboard.writeText(text)
            setCopied(true)
          }}
          size="xs"
          type="button"
          variant="ghost"
        >
          <span className="sr-only">Copy to clipboard</span>
          {copied ? (
            <CheckIcon className="size-4" />
          ) : (
            <CopyIcon className="size-4" />
          )}
          <span className="sr-only">
            {copied ? 'Copied' : 'Copy to clipboard'}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">
        <p>Copy to clipboard</p>
      </TooltipContent>
    </Tooltip>
  )
}
