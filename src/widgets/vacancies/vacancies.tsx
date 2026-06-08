'use client'

import { useState } from 'react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { VacancyDetailModal } from '@/entities/vacancy/ui/vacancy-detail-modal'
import { Vacancy as VacancyType } from '@/entities/competition/types'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface Vacancy {
  id: string
  title: string
  description: string
  location: string
  employmentType: string
  requirements: string[]
  responsibilities?: string[]
  conditions?: string[]
  tags?: string[]
}

const vacancies: Vacancy[] = [
  {
    id: '1',
    title: 'Legal Assistant',
    description: 'Automated document review: plain language summaries, key clauses, and personalized recommendations.',
    location: 'Moscow',
    employmentType: 'Full-time',
    tags: ['Vacancy', 'Legal'],
    requirements: [
      '3+ years of C++ or Java development experience',
      'Strong knowledge of algorithms and data structures',
      'Experience with multithreading and asynchronous programming',
      'Understanding of financial markets and trading systems',
      'SQL and database experience',
    ],
    responsibilities: [
      'Automated analysis of document text',
      'Translating complex legal wording into plain language',
      'Highlighting critical contract clauses',
      'Generating personalized recommendations',
    ],
    conditions: [
      'Employment under local labor law',
      'Hours: 09:30–18:00, Mon–Fri',
      'Health insurance after probation',
      'Annual bonus',
      'Office within walking distance of the metro',
    ],
  },
  {
    id: '2',
    title: 'Data Scientist',
    description: 'Work with large financial market datasets, build forecasting models, analyze market trends, and deliver analytics solutions.',
    location: 'Saint Petersburg',
    employmentType: 'Part-time',
    tags: ['Vacancy', 'Analytics'],
    requirements: [
      'Python and data analysis libraries (pandas, numpy, scikit-learn)',
      'SQL and database experience',
      'Experience building ML models',
      'Understanding of financial markets',
      'Data visualization and presentation skills',
    ],
    responsibilities: [
      'Analyze financial market segments using available databases',
      'Create and maintain reference data in internal systems',
      'Competitive analysis and sales forecasting models',
      'Analytical materials and reports for senior management',
    ],
    conditions: [
      'Employment under local labor law',
      'Hours: 09:30–18:00, Mon–Fri',
      'Health insurance after probation',
      'Annual bonus',
      'Office near metro and commuter rail',
    ],
  },
  {
    id: '3',
    title: 'DevOps Engineer',
    description: 'Support and evolve trading infrastructure, ensuring high availability and performance of mission-critical systems.',
    location: 'Moscow',
    employmentType: 'Full-time',
    tags: ['Vacancy', 'DevOps'],
    requirements: [
      'Linux/Unix systems experience',
      'Docker and Kubernetes',
      'CI/CD setup experience',
      'Monitoring and logging (Prometheus, Grafana, ELK)',
      'Cloud platform experience',
    ],
    responsibilities: [
      'Support and evolve trading system infrastructure',
      'Configure and optimize CI/CD pipelines',
      'Monitor and ensure high system availability',
      'Automate routine operations',
    ],
    conditions: [
      'Employment under local labor law',
      'Competitive salary',
      'Health insurance from day one',
      'Remote work option',
      'Professional development and training',
    ],
  },
  {
    id: '4',
    title: 'Financial Analyst',
    description: 'Market data analysis, analytical reporting, and work with issuers and market participants.',
    location: 'Moscow',
    employmentType: 'Full-time',
    tags: ['Vacancy', 'Finance'],
    requirements: [
      'Degree in economics or finance',
      'Experience in financial markets',
      'Excel and analytics tools',
      'Ability to work with large data volumes',
      'Strong analytical thinking',
    ],
    responsibilities: [
      'Market data analysis and reporting',
      'Monitoring financial markets and trends',
      'Work with issuers and market participants',
      'Presentations for leadership',
    ],
    conditions: [
      'Employment under local labor law',
      'Stable salary plus bonuses',
      'Health insurance for employee and family',
      'Corporate training',
      'Modern office',
    ],
  },
]

function LocationIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path 
        d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z" 
        fill="#6F6F7C"
      />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path 
        d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12.5 13H11V7H12.5V11.5H16V13H12.5Z" 
        fill="#6F6F7C"
      />
    </svg>
  )
}

function CheckmarkIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path 
        d="M9.55 18L3.85 12.3L5.275 10.875L9.55 15.15L18.725 5.975L20.15 7.4L9.55 18Z" 
        fill="#6F6F7C"
      />
    </svg>
  )
}

interface VacancyCardProps {
  vacancy: Vacancy
  onOpenModal: (vacancy: Vacancy) => void
}

function VacancyCard({ vacancy, onOpenModal }: VacancyCardProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '30px',
        padding: '30px 30px 48px 30px',
        borderRadius: '8px',
        background: 'linear-gradient(90deg, rgb(21, 21, 25) 0%, rgb(21, 21, 25) 100%)',
        width: '100%',
        maxWidth: '556px',
      }}
    >
      {/* Title and Description */}
      <div className="flex flex-col gap-3.5">
        <h3
          style={{
            fontFamily: 'Inter, sans-serif',
            fontWeight: 500,
            fontSize: '28px',
            lineHeight: '32px',
            letterSpacing: '-0.504px',
            color: '#FFF',
            margin: 0,
          }}
        >
          {vacancy.title}
        </h3>
        <p
          style={{
            fontFamily: 'Inter, sans-serif',
            fontWeight: 400,
            fontSize: '17px',
            lineHeight: '24px',
            letterSpacing: '-0.17px',
            color: 'rgba(255, 255, 255, 0.56)',
            margin: 0,
            maxWidth: '419px',
          }}
        >
          {vacancy.description}
        </p>
      </div>

      {/* Location and Employment Type */}
      <div className="flex gap-5 items-center flex-wrap">
        <div className="flex gap-2.5 items-center">
          <LocationIcon />
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 400,
              fontSize: '17px',
              lineHeight: '24px',
              letterSpacing: '-0.17px',
              color: '#6F6F7C',
            }}
          >
            {vacancy.location}
          </span>
        </div>
        <div className="flex gap-2.5 items-center">
          <ClockIcon />
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 400,
              fontSize: '17px',
              lineHeight: '24px',
              letterSpacing: '-0.17px',
              color: '#6F6F7C',
            }}
          >
            {vacancy.employmentType}
          </span>
        </div>
      </div>

      {/* Requirements */}
      <div className="flex flex-col gap-6 py-6">
        <h4
          style={{
            fontFamily: 'Inter, sans-serif',
            fontWeight: 500,
            fontSize: '24px',
            lineHeight: '28px',
            letterSpacing: '-0.384px',
            color: '#FFF',
            margin: 0,
          }}
        >
          Requirements
        </h4>
        <div className="flex flex-col gap-3.5">
          {vacancy.requirements.map((requirement, index) => (
            <div key={index} className="flex gap-2.5 items-start">
              <div className="flex-shrink-0">
                <CheckmarkIcon />
              </div>
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 400,
                  fontSize: '17px',
                  lineHeight: '24px',
                  letterSpacing: '-0.17px',
                  color: '#6F6F7C',
                }}
              >
                {requirement}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Button */}
      <button
        onClick={() => onOpenModal(vacancy)}
        className="transition-all duration-200 hover:opacity-90 cursor-pointer"
        style={{
          display: 'flex',
          padding: '16px 24px',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#242127',
          borderRadius: '8px',
          border: 'none',
          color: '#EBEBF2',
          fontFamily: 'Inter, sans-serif',
          fontSize: '17px',
          fontWeight: 600,
          lineHeight: '24px',
          letterSpacing: '-0.204px',
          width: 'fit-content',
        }}
      >
        Learn more
      </button>
    </div>
  )
}

export function Vacancies() {
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleOpenModal = (vacancy: Vacancy) => {
    setSelectedVacancy(vacancy)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedVacancy(null)
  }

  const convertToVacancyType = (vacancy: Vacancy): VacancyType => ({
    id: vacancy.id,
    title: vacancy.title,
    description: vacancy.description,
    location: vacancy.location,
    employmentType: vacancy.employmentType as VacancyType['employmentType'],
    requirements: vacancy.requirements,
    responsibilities: vacancy.responsibilities,
    conditions: vacancy.conditions,
    tags: vacancy.tags,
  })

  return (
    <>
      <section
        className="relative overflow-hidden"
        style={{
          backgroundColor: '#0D0D0D',
          padding: '100px 40px',
        }}
      >
        {/* Background gradient */}
        <div
          className="absolute pointer-events-none"
          style={{
            width: '2252px',
            height: '2238px',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%) rotate(-117deg)',
            background: 'radial-gradient(ellipse at center, rgba(80, 40, 100, 0.15) 0%, transparent 70%)',
            opacity: 0.6,
          }}
        />

        <div className="relative z-10 flex flex-col items-center gap-[50px] w-full">
          {/* Header */}
          <div className="flex flex-col items-center gap-3 text-center">
            <h2
              className={`${interTight.className}`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
                fontWeight: 400,
                fontSize: 'clamp(32px, 4vw, 52px)',
                lineHeight: '56px',
                letterSpacing: '-1.04px',
                margin: 0,
              }}
            >
              Open positions
            </h2>
            <p
              style={{
                color: 'rgba(255, 255, 255, 0.72)',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 400,
                fontSize: '17px',
                lineHeight: '24px',
                letterSpacing: '-0.17px',
                margin: 0,
                maxWidth: '600px',
              }}
            >
              Acme Exchange is hiring specialists to join the team
            </p>
          </div>

          {/* Cards Grid */}
          <div
            className="grid gap-[18px] w-full max-w-[1130px]"
            style={{
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 500px), 1fr))',
            }}
          >
            {vacancies.map((vacancy) => (
              <VacancyCard key={vacancy.id} vacancy={vacancy} onOpenModal={handleOpenModal} />
            ))}
          </div>
        </div>
      </section>

      {/* Vacancy Detail Modal */}
      {selectedVacancy && (
        <VacancyDetailModal
          vacancy={convertToVacancyType(selectedVacancy)}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
        />
      )}
    </>
  )
}
