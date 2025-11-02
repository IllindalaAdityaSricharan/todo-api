import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyToken } from '@/lib/auth'
import { summarizeDocument } from '@/lib/claude'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Verify authentication
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    const payload = verifyToken(token)

    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    // Get document
    const document = await db.document.findFirst({
      where: {
        id,
        userId: payload.userId,
      }
    })

    if (!document) {
      return NextResponse.json(
        { error: 'Document not found' },
        { status: 404 }
      )
    }

    // Update status to processing
    await db.document.update({
      where: { id },
      data: { status: 'processing' }
    })

    try {
      // Generate summary using Claude
      const summary = await summarizeDocument(document.content, document.title)

      // Update document with summary
      const updatedDocument = await db.document.update({
        where: { id },
        data: {
          summary,
          status: 'completed',
          processedAt: new Date(),
        }
      })

      return NextResponse.json({ document: updatedDocument })
    } catch (error) {
      // Update status to failed
      await db.document.update({
        where: { id },
        data: { status: 'failed' }
      })
      throw error
    }
  } catch (error) {
    console.error('Summarize error:', error)
    return NextResponse.json(
      { error: 'Failed to summarize document' },
      { status: 500 }
    )
  }
}
