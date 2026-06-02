# AI Photo Description Tool

A small web app that lets users upload an image and get an **AI-generated description** plus **3–6 tags**. Built as a learning project focused on **file handling**, **API integration**, and **validation** in a modern Next.js app.

## Key Features

- Upload an image (drag & drop or file picker)
- Client-side validation and resizing before upload
- Server-side validation (size, type, image dimensions)
- Content moderation before generating a description
- AI response returned as structured JSON (description + tags)
- Copy-to-clipboard for the generated description

## Tech Stack

- **Next.js** 16 (App Router)
- **React** 19
- **TypeScript**
- **Tailwind CSS** + **shadcn/ui**
- **OpenAI API**

## Running Locally

Install dependencies:

```bash
pnpm install
```

Set environment variables:

```bash
cp .env.example .env
```

Add your OpenAI key in `.env`:

```bash
OPENAI_API_KEY=your_key_here
```

Start the dev server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Live Demo

https://ai-photo-description.vercel.app

## Author

Created by **Rastislav Elias**  
https://rastislavelias.com
