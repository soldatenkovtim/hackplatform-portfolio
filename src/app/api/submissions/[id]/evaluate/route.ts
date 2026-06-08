import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000'

// PUT - оценить решение (для судей)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Проверяем, что пользователь - судья или админ
    const userRole = (session.user as any)?.role
    const userId = (session.user as any)?.id || session.user.email
    const userEmail = session.user.email
    
    const isJudge = userRole === 'judge' || userId === 'judge-1' || userEmail === 'judge@hackplatform.com'
    const isAdmin = userRole === 'admin' || userId === 'admin-1'
    
    if (!isJudge && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden: Only judges can evaluate submissions' }, { status: 403 })
    }

    const body = await request.json()
    const { score, feedback } = body

    if (score === undefined || score < 0 || score > 10) {
      return NextResponse.json({ error: 'Score must be between 0 and 10' }, { status: 400 })
    }

    const response = await fetch(`${BACKEND_URL}/api/v1/submissions/${params.id}/evaluate`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        score,
        feedback: feedback || '',
        evaluated_by: userId,
      }),
    })

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
      }
      throw new Error(`Backend error: ${response.status}`)
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error evaluating submission:', error)
    return NextResponse.json(
      { error: 'Failed to evaluate submission' },
      { status: 500 }
    )
  }
}
