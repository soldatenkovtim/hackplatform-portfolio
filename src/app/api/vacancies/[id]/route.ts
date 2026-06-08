import { NextResponse } from 'next/server'
import { getVacancyById } from '@/entities/vacancy'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const vacancyId = params.id
    const vacancyWithSource = getVacancyById(vacancyId)
    
    if (!vacancyWithSource) {
      return NextResponse.json(
        { error: 'Вакансия не найдена' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(vacancyWithSource)
  } catch (error) {
    console.error('Error fetching vacancy:', error)
    return NextResponse.json(
      { error: 'Error при загрузке вакансии' },
      { status: 500 }
    )
  }
}
