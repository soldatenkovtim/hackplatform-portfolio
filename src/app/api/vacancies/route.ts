import { NextResponse } from 'next/server'
import { getAllVacancies } from '@/entities/vacancy'

export async function GET() {
  try {
    const vacanciesWithSource = getAllVacancies()
    // Возвращаем только вакансии для обратной совместимости
    const vacancies = vacanciesWithSource.map(v => v.vacancy)
    return NextResponse.json(vacancies)
  } catch (error) {
    console.error('Error fetching vacancies:', error)
    return NextResponse.json(
      { error: 'Error при загрузке вакансий' },
      { status: 500 }
    )
  }
}
