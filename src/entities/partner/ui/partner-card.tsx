import { Partner } from '../types'
import { Badge } from '@/shared/ui'
import { Building2, ExternalLink, Briefcase } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface PartnerCardProps {
  partner: Partner
}

export function PartnerCard({ partner }: PartnerCardProps) {
  return (
    <Link href={`/partners/${partner.id}`}>
      <div 
        className="h-full flex flex-col transition-all duration-300 cursor-pointer overflow-hidden rounded-xl group"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
        }}
      >
        <div className="p-3 sm:p-4">
          <div className="flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
            <div 
              className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 flex items-center justify-center rounded-lg flex-shrink-0 transition-colors"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              {partner.logo ? (
                <Image
                  src={partner.logo}
                  alt={partner.name}
                  width={80}
                  height={80}
                  className="object-contain p-1 sm:p-2 w-full h-full"
                  onError={(e) => {
                    // Fallback на иконку, если логотип не загрузился
                    const target = e.target as HTMLImageElement
                    target.style.display = 'none'
                    const parent = target.parentElement
                    if (parent) {
                      parent.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg class="w-10 h-10" style="color: rgba(255, 255, 255, 0.6)" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg></div>'
                    }
                  }}
                />
              ) : (
                <Building2 className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1 sm:mb-2">
                <h3 
                  className={`${interTight.className} font-semibold text-base sm:text-lg transition-colors line-clamp-2`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  {partner.name}
                </h3>
                {partner.vacancies && partner.vacancies.length > 0 && (
                  <Badge variant="primary" className="flex items-center gap-1 flex-shrink-0">
                    <Briefcase className="w-3 h-3" />
                    {partner.vacancies.length}
                  </Badge>
                )}
              </div>
              {partner.industry && (
                <p 
                  className="text-sm mb-2"
                  style={{
                    color: 'rgba(255, 255, 255, 0.6)',
                  }}
                >
                  {partner.industry}
                </p>
              )}
            </div>
          </div>

          <p 
            className="text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-3 flex-grow"
            style={{
              color: 'rgba(255, 255, 255, 0.72)',
            }}
          >
            {partner.description}
          </p>

          <div 
            className="mt-auto pt-3 sm:pt-4"
            style={{
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span 
                  className="text-sm font-medium group-hover:underline"
                  style={{
                    color: '#A78BFA',
                  }}
                >
                  Learn more
                </span>
                {partner.vacancies && partner.vacancies.length > 0 && (
                  <span 
                    className="text-xs"
                    style={{
                      color: 'rgba(255, 255, 255, 0.6)',
                    }}
                  >
                    • {partner.vacancies.length} {partner.vacancies.length === 1 ? 'вакансия' : partner.vacancies.length < 5 ? 'вакансии' : 'вакансий'}
                  </span>
                )}
              </div>
              <ExternalLink 
                className="w-4 h-4 transition-colors" 
                style={{
                  color: 'rgba(255, 255, 255, 0.6)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#A78BFA'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
