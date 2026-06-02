'use client'
import { motion } from 'framer-motion'
import { XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

export function ErrorAlert({
  error,
  closeError,
}: {
  error: string
  closeError: () => void
}) {
  return (
    <motion.div
      key="error"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
    >
      <div className="pt-4">
        <div className="flex justify-between gap-4 rounded-xl border-3 border-red-700 p-4">
          <p className="text-sm text-red-700">{error}</p>
          <Button
            className="-my-0.5 -mr-1 text-red-700"
            onClick={closeError}
            size="xs"
            type="button"
            variant="ghost"
          >
            <XIcon className="size-4" />
            <span className="sr-only">Close</span>
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
