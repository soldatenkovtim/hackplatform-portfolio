'use client'

import { useState, useEffect } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, startOfWeek, endOfWeek, addMonths, subMonths, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { clsx } from 'clsx'
import { useSession } from 'next-auth/react'
import { Competition } from '@/entities/competition/types'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface CalendarProps {
  className?: string
}

interface CompetitionDeadline {
  date: Date
  competitionId: string
  title: string
  isRegistered: boolean
}

export function Calendar({ className }: CalendarProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [today, setToday] = useState(new Date())
  const [allCompetitions, setAllCompetitions] = useState<Competition[]>([])
  const [userCompetitions, setUserCompetitions] = useState<string[]>([])
  const [deadlines, setDeadlines] = useState<CompetitionDeadline[]>([])
  const [isLoadingDeadlines, setIsLoadingDeadlines] = useState(true)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    const updateToday = () => {
      const now = new Date()
      setToday((prevToday) => {
        if (
          now.getDate() !== prevToday.getDate() ||
          now.getMonth() !== prevToday.getMonth() ||
          now.getFullYear() !== prevToday.getFullYear()
        ) {
          setCurrentDate((prevCurrentDate) => {
            if (isSameMonth(prevCurrentDate, now)) {
              return now
            }
            return prevCurrentDate
          })
          return now
        }
        return prevToday
      })
    }

    const interval = setInterval(updateToday, 60000)
    updateToday()

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const loadCompetitions = async () => {
      try {
        setIsLoadingDeadlines(true)
        
        const response = await fetch('/api/competitions')
        if (response.ok) {
          const competitions = await response.json()
          setAllCompetitions(competitions)

          const userId = (session?.user as any)?.id || session?.user?.email
          let registeredIds: string[] = []
          
          if (userId) {
            registeredIds = competitions.slice(0, 3).map((c: Competition) => c.id)
            setUserCompetitions(registeredIds)
          }

          const deadlinesList: CompetitionDeadline[] = []
          competitions.forEach((competition: Competition) => {
            if (competition.endDate) {
              try {
                const deadlineDate = parseISO(competition.endDate)
                const isRegistered = userId ? registeredIds.includes(competition.id) : false
                
                deadlinesList.push({
                  date: deadlineDate,
                  competitionId: competition.id,
                  title: competition.title,
                  isRegistered,
                })
              } catch (error) {
                console.error('Error parsing date:', competition.endDate, error)
              }
            }
          })

          setDeadlines(deadlinesList)
        }
      } catch (error) {
        console.error('Error loading competitions:', error)
      } finally {
        setIsLoadingDeadlines(false)
      }
    }

    if (session) {
      loadCompetitions()
    }
  }, [session])

  const monthStart = startOfMonth(currentDate)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  
  // Always show 6 weeks (42 days) for consistent height
  const days = eachDayOfInterval({ 
    start: calendarStart, 
    end: new Date(calendarStart.getTime() + 41 * 24 * 60 * 60 * 1000) 
  })

  const goToPreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const isCurrentMonth = isSameMonth(currentDate, today)
  const isTodayInView = isSameMonth(currentDate, today)

  const handleDayClick = (day: Date) => {
    setSelectedDate(day)
    setIsModalOpen(true)
  }

  const getDayEvents = (day: Date) => {
    return deadlines.filter(d => isSameDay(d.date, day))
  }

  const formatMonthYear = (date: Date) => {
    const month = format(date, 'LLLL', { locale: ru })
    const year = format(date, 'yyyy')
    return `${month.charAt(0).toUpperCase() + month.slice(1)} ${year}`
  }

  return (
    <div className="relative">
      {/* Event panel - appears to the left of calendar */}
      {isModalOpen && selectedDate && (
        <>
          {/* Dark backdrop overlay */}
          <div 
            className="fixed inset-0 z-[100] bg-black/75"
            onClick={() => setIsModalOpen(false)}
          />
          <div 
            className="absolute right-full mr-[16px] top-0 z-[101] w-[434px] rounded-[8px] overflow-hidden max-h-[620px] overflow-y-auto"
            style={{
              backgroundColor: '#151519',
            }}
          >
            <div className="p-[24px] pt-[20px]">
              {/* Header */}
              <div className="flex items-center justify-between mb-[24px]">
                <h3 
                  className="text-[24px] font-medium tracking-[-0.384px] leading-[28px]"
                  style={{ color: '#ffffff', fontFamily: 'Inter, sans-serif' }}
                >
                  {format(selectedDate, 'dd.MM.yyyy')}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-[8px] transition-opacity hover:opacity-70"
                  style={{ color: '#ffffff' }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {(() => {
                const dayEvents = deadlines.filter(d => isSameDay(d.date, selectedDate))
                
                if (dayEvents.length === 0) {
                  return (
                    <div className="text-center py-8">
                      <p 
                        className="text-[17px] leading-[24px] tracking-[-0.17px]"
                        style={{ color: 'rgba(255, 255, 255, 0.6)', fontFamily: 'Inter, sans-serif' }}
                      >
                        Nothing today 🤷
                      </p>
                    </div>
                  )
                }

                const registeredEvents = dayEvents.filter(d => d.isRegistered)
                const otherEvents = dayEvents.filter(d => !d.isRegistered)

                return (
                  <div className="space-y-[22px]">
                    {registeredEvents.length > 0 && (
                      <div>
                        <p 
                          className="text-[17px] font-normal leading-[24px] tracking-[-0.17px] mb-[12px]"
                          style={{ color: '#ffffff', fontFamily: 'Inter, sans-serif' }}
                        >
                          Your competitions ({registeredEvents.length})
                        </p>
                        
                        <div className="space-y-[12px]">
                          {registeredEvents.map((event) => {
                            const comp = allCompetitions.find(c => c.id === event.competitionId)
                            const hasImage = comp?.imageUrl
                            
                            return (
                              <Link
                                key={event.competitionId}
                                href={`/competitions/${event.competitionId}`}
                                onClick={() => setIsModalOpen(false)}
                                className="block rounded-[8px] overflow-hidden transition-all hover:opacity-90"
                                style={{
                                  backgroundColor: '#1e1e1f',
                                }}
                              >
                                {hasImage ? (
                                  <div className="p-[10px]">
                                    <p 
                                      className="text-[17px] font-normal leading-[24px] tracking-[-0.17px] mb-[10px]"
                                      style={{ color: '#ffffff', fontFamily: 'Inter, sans-serif' }}
                                    >
                                      {event.title}
                                    </p>
                                    <div className="relative w-full h-[266px] rounded-[4px] overflow-hidden">
                                      <img 
                                        src={comp.imageUrl} 
                                        alt={event.title}
                                        className="absolute inset-0 w-full h-full object-cover"
                                      />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="px-[15px] py-[8px]">
                                    <p 
                                      className="text-[16px] font-normal leading-[24px] tracking-[-0.128px]"
                                      style={{ color: '#ffffff', fontFamily: 'Inter, sans-serif' }}
                                    >
                                      {event.title}
                                    </p>
                                    <p 
                                      className="text-[12px] font-normal leading-[16px] mt-[6px] truncate"
                                      style={{ color: '#ffffff', fontFamily: 'Inter, sans-serif' }}
                                    >
                                      Ends: {event.date.toLocaleDateString('ru-RU', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                      })}
                                    </p>
                                  </div>
                                )}
                              </Link>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {otherEvents.length > 0 && (
                      <div>
                        <p 
                          className="text-[17px] font-normal leading-[24px] tracking-[-0.17px] mb-[12px]"
                          style={{ color: '#ffffff', fontFamily: 'Inter, sans-serif' }}
                        >
                          Other competitions ({otherEvents.length})
                        </p>
                        
                        <div className="space-y-[12px]">
                          {otherEvents.map((event) => {
                            const comp = allCompetitions.find(c => c.id === event.competitionId)
                            const hasImage = comp?.imageUrl
                            
                            return (
                              <Link
                                key={event.competitionId}
                                href={`/competitions/${event.competitionId}`}
                                onClick={() => setIsModalOpen(false)}
                                className="block rounded-[8px] overflow-hidden transition-all hover:opacity-90"
                                style={{
                                  backgroundColor: '#1e1e1f',
                                }}
                              >
                                {hasImage ? (
                                  <div className="p-[10px]">
                                    <p 
                                      className="text-[17px] font-normal leading-[24px] tracking-[-0.17px] mb-[10px]"
                                      style={{ color: '#ffffff', fontFamily: 'Inter, sans-serif' }}
                                    >
                                      {event.title}
                                    </p>
                                    <div className="relative w-full h-[266px] rounded-[4px] overflow-hidden">
                                      <img 
                                        src={comp.imageUrl} 
                                        alt={event.title}
                                        className="absolute inset-0 w-full h-full object-cover"
                                      />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="px-[15px] py-[8px]">
                                    <p 
                                      className="text-[16px] font-normal leading-[24px] tracking-[-0.128px]"
                                      style={{ color: '#ffffff', fontFamily: 'Inter, sans-serif' }}
                                    >
                                      {event.title}
                                    </p>
                                    <p 
                                      className="text-[12px] font-normal leading-[16px] mt-[6px] truncate"
                                      style={{ color: '#ffffff', fontFamily: 'Inter, sans-serif' }}
                                    >
                                      Ends: {event.date.toLocaleDateString('ru-RU', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                      })}
                                    </p>
                                  </div>
                                )}
                              </Link>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })()}
            </div>
          </div>
        </>
      )}

      <div 
        className={clsx('rounded-[20px] overflow-hidden relative', className, isModalOpen && 'z-[101]')}
        style={{
          backgroundColor: '#151519',
          boxShadow: '10px 3.75px 27.5px 12.5px rgba(0, 0, 0, 0.13)',
        }}
      >
      {/* Header */}
      <div className="flex items-center justify-between px-[30px] pt-[30px] pb-0">
        <h3 
          className="text-[22px] font-semibold tracking-[0.22px]"
          style={{ color: '#ebebeb', fontFamily: 'Inter, sans-serif' }}
        >
          {formatMonthYear(currentDate)}
        </h3>
        <div className="flex items-center gap-[30px]">
          <button
            onClick={goToPreviousMonth}
            className="p-0 transition-opacity hover:opacity-70"
            style={{ color: '#ebebeb' }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goToNextMonth}
            className="p-0 transition-opacity hover:opacity-70"
            style={{ color: '#ebebeb' }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Divider */}
      <div 
        className="mx-[30px] mt-[16px] h-px"
        style={{ backgroundColor: 'rgba(235, 235, 235, 0.2)' }}
      />

      {/* Week days */}
      <div className="flex gap-[7.5px] px-[30px] pt-[20px]">
        {['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'].map((day) => (
          <div
            key={day}
            className="flex-1 text-center text-[16px] font-medium uppercase p-[5px]"
            style={{ color: '#ebebeb', fontFamily: 'Inter, sans-serif' }}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex flex-col gap-[20px] px-[30px] pt-[25px] pb-[30px]">
        {Array.from({ length: Math.ceil(days.length / 7) }).map((_, weekIndex) => (
          <div key={weekIndex} className="flex justify-between">
            {days.slice(weekIndex * 7, (weekIndex + 1) * 7).map((day) => {
              const isToday = isSameDay(day, today)
              const isCurrentMonthDay = isSameMonth(day, currentDate)

              const dayDeadlines = deadlines.filter(d => isSameDay(d.date, day))
              const registeredDeadlines = dayDeadlines.filter(d => d.isRegistered)
              const allDeadlines = dayDeadlines.filter(d => !d.isRegistered)

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => isCurrentMonthDay && handleDayClick(day)}
                  className={clsx(
                    'w-[30px] h-[30px] flex items-center justify-center text-[22px] font-medium transition-all relative',
                    isToday && 'rounded-[10px]',
                    isCurrentMonthDay && !isToday && 'hover:bg-white/10 rounded-[10px]',
                    !isCurrentMonthDay && 'cursor-default'
                  )}
                  style={{
                    backgroundColor: isToday ? '#6553c9' : 'transparent',
                    color: !isCurrentMonthDay 
                      ? 'transparent' 
                      : isToday 
                        ? '#fdfdfd' 
                        : '#ebebeb',
                    fontFamily: 'Inter, sans-serif',
                  }}
                  disabled={!isCurrentMonthDay}
                >
                  {format(day, 'd')}
                  
                  {/* Deadline indicators */}
                  {dayDeadlines.length > 0 && isCurrentMonthDay && (
                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 flex items-center gap-0.5">
                      {registeredDeadlines.length > 0 && (
                        <div 
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: '#a855f7' }}
                        />
                      )}
                      {allDeadlines.length > 0 && (
                        <div 
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: '#f97316' }}
                        />
                      )}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div 
        className="mx-[30px] mb-[30px] pt-[20px]"
        style={{ borderTop: '1px solid rgba(235, 235, 235, 0.2)' }}
      >
        <h4 
          className="text-[14px] font-semibold mb-3"
          style={{ color: '#ebebeb', fontFamily: 'Inter, sans-serif' }}
        >
          Legend
        </h4>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: '#6553c9' }}
            />
            <span 
              className="text-[13px]"
              style={{ color: 'rgba(235, 235, 235, 0.72)', fontFamily: 'Inter, sans-serif' }}
            >
              Today
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: '#a855f7' }}
            />
            <span 
              className="text-[13px]"
              style={{ color: 'rgba(235, 235, 235, 0.72)', fontFamily: 'Inter, sans-serif' }}
            >
              Your competitions
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: '#f97316' }}
            />
            <span 
              className="text-[13px]"
              style={{ color: 'rgba(235, 235, 235, 0.72)', fontFamily: 'Inter, sans-serif' }}
            >
              Other competitions
            </span>
          </div>
        </div>
      </div>

      </div>
    </div>
  )
}
