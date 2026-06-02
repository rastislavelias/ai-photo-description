import { InfoIcon } from 'lucide-react'

import { Alert, AlertDescription } from '@/components/ui/alert'

export function Disclaimer() {
  return (
    <Alert>
      <InfoIcon />
      <AlertDescription className="mt-0.5 text-xs">
        Your image may be processed by AI (OpenAI). Avoid sensitive content.
      </AlertDescription>
    </Alert>
  )
}
