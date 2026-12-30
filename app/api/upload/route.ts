import { randomUUID } from 'node:crypto'
import { put } from '@vercel/blob'
import { NextResponse } from 'next/server'
import { hasValidAdminKey } from '@/lib/admin-auth'

export const runtime = 'nodejs'

const MAX_UPLOAD_SIZE = 4 * 1024 * 1024
const imageTypes = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const

export async function POST(request: Request) {
  if (!process.env.ADMIN_EDIT_KEY) {
    return NextResponse.json({ error: 'Admin saving is not configured on the server.' }, { status: 503 })
  }

  if (!hasValidAdminKey(request)) {
    return NextResponse.json({ error: 'Enter the correct admin key before uploading.' }, { status: 401 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Choose an image file to upload.' }, { status: 400 })
  }

  const file = formData.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Choose an image file to upload.' }, { status: 400 })
  }

  if (!Object.hasOwn(imageTypes, file.type)) {
    return NextResponse.json({ error: 'Use a PNG, JPEG, WebP, AVIF, or GIF image.' }, { status: 415 })
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_SIZE) {
    return NextResponse.json({ error: 'Images must be 4 MB or smaller.' }, { status: 413 })
  }

  try {
    const extension = imageTypes[file.type as keyof typeof imageTypes]
    const blob = await put(`portfolio/${randomUUID()}.${extension}`, file, {
      access: 'public',
      addRandomSuffix: false,
      contentType: file.type,
    })

    return NextResponse.json({ url: blob.url }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'The image could not be uploaded. Check the Blob connection and try again.' }, { status: 500 })
  }
}
