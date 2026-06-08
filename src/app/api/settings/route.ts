import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getMockUsers } from '../profile/mock-data'

export async function GET() {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || session.user.email
    const mockUsers = getMockUsers()
    const user = mockUsers[userId]
    
    if (!user) {
      return NextResponse.json({
        email: session.user.email || '',
        phone: null,
        phoneVerified: false,
        identityVerified: false,
      })
    }

    return NextResponse.json({
      email: user.email || session.user.email || '',
      phone: user.phone || null,
      phoneVerified: user.phoneVerified || false,
      identityVerified: user.identityVerified || false,
    })
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
