'use client'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import {
  CameraIcon,
  ExternalLinkIcon,
  MoveRightIcon,
  TextAlignStartIcon,
} from 'lucide-react'

import Form from './form'

export default function Home() {
  return (
    <>
      <motion.div
        layout
        className="mx-auto flex w-full max-w-md flex-col justify-center gap-4 px-6 py-10 sm:gap-8 sm:p-8"
      >
        <Header />
        <motion.main layout>
          <Form />
        </motion.main>
      </motion.div>
      <Footer />
    </>
  )
}

function Header() {
  return (
    <motion.header layout>
      <h1 className="text-center text-xl leading-10 font-semibold tracking-tight">
        <div className="mb-2 flex justify-center gap-1">
          <CameraIcon size={20} />
          <MoveRightIcon size={20} strokeWidth={1.7} />
          <TextAlignStartIcon size={20} />
        </div>
        AI Photo Description tool
      </h1>
    </motion.header>
  )
}

function Footer() {
  return (
    <footer>
      <p className="mx-auto max-w-md p-6 text-center text-xs/5 sm:p-8">
        AI Photo Description Tool is a Next.js app that lets users upload an
        image and get an AI-generated description, focusing on file handling and
        API integration. The source code is available on{' '}
        <a
          href="https://github.com/rastislavelias/ai-photo-description"
          target="_blank"
          className="inline-flex items-center gap-1 hover:underline hover:underline-offset-2"
        >
          GitHub <ExternalLinkIcon className="size-3" />
        </a>
        . Created by{' '}
        <a
          className="inline-flex items-center gap-1 hover:underline hover:underline-offset-2"
          href="https://rastislavelias.com"
          target="_blank"
        >
          Rastislav Elias <ExternalLinkIcon className="size-3" />
        </a>
        .
      </p>
    </footer>
  )
}
