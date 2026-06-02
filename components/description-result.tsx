'use client'
import Image from 'next/image'
import clsx from 'clsx'
import { LoaderPinwheelIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CopyToClipboardButton } from '@/components/copy-to-clipboard-button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

import type { State } from '@/app/form'
type DescriptionResultProps = {
  preview: string
  state: State
  description: string | null
  tags: string[] | null
  onReset: () => void
}

export function DescriptionResult({
  preview,
  state,
  description,
  tags,
  onReset,
}: DescriptionResultProps) {
  return (
    <>
      <div className="relative aspect-square overflow-hidden rounded-xl border-3 border-zinc-950">
        <Image
          alt="Preview"
          className="object-cover"
          fill
          sizes="(min-width: 640px) 378px, 100vw"
          src={preview}
          unoptimized
        />
        <div
          className={clsx(
            'pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/50 backdrop-blur-sm transition-opacity',
            state === 'loading' ? 'opacity-100' : 'opacity-0'
          )}
        >
          <LoaderPinwheelIcon
            className="size-12 animate-spin"
            strokeWidth={1}
          />
          <p className="text-sm">Describing...</p>
        </div>
      </div>
      {state === 'success' && description && (
        <div className="flex flex-col gap-6 py-6">
          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="description">
                AI-generated description
              </FieldLabel>
              <CopyToClipboardButton text={description} />
            </div>
            <Textarea
              className="resize-none"
              id="description"
              name="description"
              readOnly
              value={description}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <span className="text-sm font-medium">Tags: </span>
            {tags?.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
          <Button onClick={onReset} type="button">
            Reset
          </Button>
        </div>
      )}
    </>
  )
}
