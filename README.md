# AI Photo Description Tool

A Next.js application that turns uploaded images into a short AI-generated description and 3–6 relevant tags.

I independently designed and built the application’s upload flow, client–server boundary, validation strategy, moderation step, structured AI response and error handling.

**Live demo:** [ai-photo-description.vercel.app](https://ai-photo-description.vercel.app)

## Overview

The project goes beyond sending an image directly to an AI API. It implements a complete image-processing flow:

1. Validate the selected file in the browser.
2. Resize large images before upload while preserving their aspect ratio.
3. Send the processed image to a server-side API route.
4. Validate the file again on the server.
5. Moderate the image before requesting a description.
6. Require a predictable structured response from the AI model.
7. Validate and normalise the response before displaying it.

Client-side validation provides immediate feedback and reduces unnecessary uploads. Server-side validation remains the trusted security boundary because browser checks can be bypassed.

## Key Features

- Image upload using drag and drop or a file picker
- Support for JPEG, PNG, WebP and GIF files
- Client-side file-type, file-size and dimension validation
- Browser-side resizing of large images before upload
- Independent server-side validation of:
  - request content type
  - file presence
  - file size
  - MIME type
  - readable image dimensions
  - maximum image dimensions
- Image-content moderation before description generation
- Strict structured AI output containing a description and 3–6 tags
- Runtime checking and normalisation of the model response
- Typed API error codes for validation, moderation and provider failures
- Loading, success and error states
- Copy-to-clipboard support for the generated description

## Request Flow

```mermaid
flowchart LR
  A["User selects an image"] --> B["Client validation"]
  B --> C["Browser-side resizing"]
  C --> D["Multipart API request"]
  D --> E["Server validation"]
  E --> F["Content moderation"]
  F --> G["AI description request"]
  G --> H["Structured response validation"]
  H --> I["Description and tags displayed"]
```

## Engineering Decisions

### Validate on both sides of the network boundary

The browser validates files to give users quick feedback, but the API route repeats the important checks because client-side validation cannot be trusted as the only protection.

The server verifies the multipart request, file presence, byte size, MIME type and actual image dimensions before calling an external API.

### Resize images before upload

Images whose longest edge exceeds the configured limit are resized in the browser using the Canvas API. Their aspect ratio is preserved and the processed image is converted to an upload-ready file.

This reduces the payload sent to the server and avoids submitting unnecessarily large images for AI processing.

### Moderate before generating

Each accepted image is checked with OpenAI’s moderation API before it is sent for description generation. Flagged content is rejected with a separate response and is not passed to the generation step.

### Require structured AI output

The description request uses a strict JSON Schema rather than relying on free-form model text. The expected response contains:

- one description
- between three and six tags
- no additional properties

The server also checks the parsed response at runtime and normalises the returned tags before sending the result to the UI.

### Use explicit error contracts

The API returns typed error codes that distinguish between:

- invalid user input
- unsupported or oversized images
- unreadable image dimensions
- moderation rejection
- moderation-service failure
- invalid model output
- OpenAI request failure
- unexpected server failure

This lets the UI display useful messages without exposing internal error details.

## Tech Stack

- **Next.js 16** with the App Router
- **React 19**
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui**
- **OpenAI API**
- **JSON Schema** for structured model output
- **image-size** for server-side dimension inspection
- **Canvas API** for client-side image resizing

## Project Structure

```text
app/
├── api/describe/
│   ├── config.ts       # Shared upload and image-processing limits
│   └── route.ts        # Validation, moderation and description pipeline
├── form.tsx            # Upload form and user-interface states
└── page.tsx

lib/
├── describe-types.ts   # Typed success and error response contracts
└── image-client.ts     # Client validation, dimensions and resizing
```

## Trade-offs and Current Scope

The project is intentionally focused on the request pipeline rather than account or storage features.

Current trade-offs include:

- Images are processed for the current request and are not saved.
- There is no authentication or description history.
- Requests are processed synchronously rather than through a background queue.
- The project does not currently include rate limiting.
- Validation and error paths are not yet covered by automated tests.

Possible future improvements include rate limiting, automated tests, authenticated history and more configurable description styles.

## Running Locally

Install the dependencies:

```bash
pnpm install
```

Create the environment file:

```bash
cp .env.example .env
```

Add your OpenAI API key:

```env
OPENAI_API_KEY=your_key_here
```

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Author

Designed and built by **Rastislav Elias**.

- [Portfolio](https://rastislavelias.com)
- [GitHub](https://github.com/rastislavelias)
- [LinkedIn](https://www.linkedin.com/in/rastislavelias)
