'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import type { Competition } from '@/entities/competition/types'

interface Credential {
  apiKey?: string | null
  login?: string | null
  password?: string | null
}

type CredentialStatus = 'none' | 'pending' | 'assigned'

interface ChampPageMobileAccessButtonProps {
  competition: Competition
  refreshKey?: number
}

const GRADIENT_BG =
  'linear-gradient(-10.26deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)'

const GRADIENT_LABEL_CLASS =
  'flex h-[42px] w-full items-center justify-center rounded-[8px] px-6 font-inter text-[17px] font-semibold leading-6 tracking-[-0.204px] text-white whitespace-nowrap transition-opacity hover:opacity-90'

function GradientButton({
  label,
  onClick,
  nodeId,
}: {
  label: string
  onClick?: () => void
  nodeId?: string
}) {
  return (
    <button
      type="button"
      className="block w-full cursor-pointer border-0 bg-transparent p-0 font-inherit"
      onClick={onClick}
      data-node-id={nodeId}
    >
      <span className={GRADIENT_LABEL_CLASS} style={{ backgroundImage: GRADIENT_BG }}>
        {label}
      </span>
    </button>
  )
}


/**
 * Мобилка, вкладка «Описание»:
 * algo    → «Получить API токен» / «Скопировать API токен», затем блок доступа (Figma 2799:13914)
 * trading → «Log in в демо аккаунт» (Figma 3007:46543)
 */
export function ChampPageMobileAccessButton({
  competition,
  refreshKey,
}: ChampPageMobileAccessButtonProps) {
  const { status: authStatus } = useSession()
  const [isParticipating, setIsParticipating] = useState(false)
  const [credential, setCredential] = useState<Credential | null>(null)
  const [credentialStatus, setCredentialStatus] = useState<CredentialStatus>('none')
  const [expanded, setExpanded] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const competitionType = competition.competitionType
  const isAlgo = competitionType === 'algo'
  const actionUrl = competition.credentialActionUrl?.trim() || null
  const accessPanelStorageKey = `champ-mobile-access-expanded:${competition.id}`

  const loadParticipation = useCallback(async () => {
    if (authStatus !== 'authenticated') {
      setIsParticipating(false)
      return
    }

    try {
      const res = await fetch(`/api/competitions/${competition.id}/participate`)
      if (!res.ok) {
        setIsParticipating(false)
        return
      }
      const data = (await res.json()) as { isParticipating?: boolean }
      setIsParticipating(Boolean(data.isParticipating))
    } catch {
      setIsParticipating(false)
    }
  }, [authStatus, competition.id, refreshKey])

  const loadCredential = useCallback(async () => {
    if (authStatus !== 'authenticated') {
      setCredential(null)
      setCredentialStatus('none')
      return
    }
    try {
      const res = await fetch(`/api/competitions/${competition.id}/credentials`)
      if (!res.ok) return
      const data = (await res.json()) as {
        credential: Credential | null
        status: CredentialStatus
      }
      setCredential(data.credential)
      setCredentialStatus(data.status)
    } catch {
      /* ignore */
    }
  }, [authStatus, competition.id, refreshKey])

  useEffect(() => {
    void loadParticipation()
    void loadCredential()
  }, [loadCredential, loadParticipation])

  useEffect(() => {
    setCopiedField(null)
  }, [competition.id, refreshKey])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const savedExpanded = window.localStorage.getItem(accessPanelStorageKey)
    setExpanded(savedExpanded === '1')
  }, [accessPanelStorageKey])

  const handleExpand = useCallback(() => {
    setExpanded(true)
    if (typeof window === 'undefined') return
    window.localStorage.setItem(accessPanelStorageKey, '1')
  }, [accessPanelStorageKey])

  const handleCopy = async (value: string, field: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch {
      /* ignore */
    }
  }

  if (!competitionType) return null
  if (!isParticipating) return null

  if (isAlgo) {
    const hasRequestedCredential =
      credentialStatus === 'pending' || credentialStatus === 'assigned'
    const shouldShowPanel = expanded || hasRequestedCredential
    const shouldShowPendingNotice = expanded && credentialStatus === 'none'

    if (!shouldShowPanel) {
      return (
        <GradientButton
          label="Get API token"
          onClick={handleExpand}
          nodeId="2862:18399"
        />
      )
    }

    return (
      <AlgoAccessPanel
        credential={credential}
        credentialStatus={credentialStatus}
        showPendingNotice={shouldShowPendingNotice}
        actionUrl={actionUrl}
        copiedField={copiedField}
        onCopy={handleCopy}
      />
    )
  }

  // trading: градиентная кнопка → блок доступа (Figma 2889:10975)
  const hasRequestedCredential =
    credentialStatus === 'pending' || credentialStatus === 'assigned'
  const shouldShowPanel = expanded || hasRequestedCredential
  const shouldShowPendingNotice = expanded && credentialStatus === 'none'

  if (!shouldShowPanel) {
    return (
      <GradientButton
        label="Log in to demo account"
        onClick={handleExpand}
        nodeId="3007:46543"
      />
    )
  }

  return (
    <TradingAccessPanel
      credential={credential}
      credentialStatus={credentialStatus}
      showPendingNotice={shouldShowPendingNotice}
      actionUrl={actionUrl}
      copiedField={copiedField}
      onCopy={handleCopy}
    />
  )
}

function AlgoAccessPanel({
  credential,
  credentialStatus,
  showPendingNotice,
  actionUrl,
  copiedField,
  onCopy,
}: {
  credential: Credential | null
  credentialStatus: CredentialStatus
  showPendingNotice: boolean
  actionUrl: string | null
  copiedField: string | null
  onCopy: (value: string, field: string) => void
}) {
  const hasToken = credentialStatus === 'assigned' && Boolean(credential?.apiKey)
  const isPending = credentialStatus === 'pending' || showPendingNotice

  if (isPending) {
    return (
      <div className="flex w-full flex-col gap-2" data-node-id="2799:13914">
        <h3
          className="m-0 font-inter text-[18px] font-medium leading-6 tracking-[-0.216px] text-white"
          data-node-id="2880:12396"
        >
          Your competition access
        </h3>
        <p
          className="m-0 font-inter text-[14px] font-normal leading-5 tracking-[-0.056px] text-[rgba(255,255,255,0.72)]"
          data-node-id="2880:12397"
        >
          Your application has been accepted. Access will be granted shortly.
        </p>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-5" data-node-id="2799:13914">
      <div className="flex flex-col gap-2">
        <h3
          className="m-0 font-inter text-[18px] font-medium leading-6 tracking-[-0.216px] text-white"
          data-node-id="2880:12396"
        >
          Your competition access
        </h3>
        <p
          className="m-0 font-inter text-[14px] font-normal leading-5 tracking-[-0.056px] text-[rgba(255,255,255,0.72)]"
          data-node-id="2880:12397"
        >
          {hasToken
            ? 'Your API token for the competition is shown below'
            : 'Get an API token to participate in the competition'}
        </p>
      </div>

      <div className="flex w-full flex-col gap-3">
        <button
          type="button"
          disabled={!hasToken}
          className="flex h-[42px] w-full items-center justify-between gap-2 overflow-hidden rounded-[8px] border-0 bg-[rgba(79,79,89,0.26)] py-2 pl-4 pr-3 text-left disabled:cursor-default"
          onClick={() => {
            if (credential?.apiKey) void onCopy(credential.apiKey, 'apiKey')
          }}
          data-node-id="2880:12398"
        >
          <span className="min-w-0 flex-1 truncate font-inter text-[16px] font-normal leading-6 tracking-[-0.128px] text-[rgba(255,255,255,0.56)]">
            {credential?.apiKey || 'Your personal API token'}
          </span>
          <span className={`flex h-6 w-6 shrink-0 items-center justify-center ${hasToken ? 'opacity-80' : 'opacity-40'}`}>
            {copiedField === 'apiKey' ? <CopiedIcon /> : <CopyIcon />}
          </span>
        </button>

        <div className="flex items-center gap-1" data-node-id="2882:12422">
          <span className="font-inter text-[16px] font-normal leading-6 tracking-[-0.2px] text-[rgba(255,255,255,0.56)]">
            What is an API token
          </span>
          <span className="flex items-center justify-center p-1">
            <QuestionIcon />
          </span>
        </div>
      </div>

      {actionUrl && hasToken ? (
        <a
          href={actionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[42px] w-full items-center justify-center rounded-[8px] bg-white px-6 font-inter text-[17px] font-semibold leading-6 tracking-[-0.204px] text-[#1a1a1f] no-underline transition-opacity hover:opacity-85"
          data-node-id="2883:12432"
        >
          Enter API token
        </a>
      ) : null}
    </div>
  )
}

function TradingAccessPanel({
  credential,
  credentialStatus,
  showPendingNotice,
  actionUrl,
  copiedField,
  onCopy,
}: {
  credential: Credential | null
  credentialStatus: CredentialStatus
  showPendingNotice: boolean
  actionUrl: string | null
  copiedField: string | null
  onCopy: (value: string, field: string) => void
}) {
  const hasLogin = credentialStatus === 'assigned' && Boolean(credential?.login)
  const loginValue = credential?.login ?? ''
  const passwordValue = credential?.password ?? ''
  const isPending = credentialStatus === 'pending' || showPendingNotice

  if (isPending) {
    return (
      <div className="flex w-full flex-col gap-2" data-node-id="2889:10975">
        <h3
          className="m-0 font-inter text-[18px] font-medium leading-6 tracking-[-0.216px] text-white"
          data-node-id="2889:11075"
        >
          Your competition access
        </h3>
        <p
          className="m-0 font-inter text-[14px] font-normal leading-5 tracking-[-0.056px] text-[rgba(255,255,255,0.72)]"
          data-node-id="2889:11052"
        >
          Your application has been accepted. Access will be granted shortly.
        </p>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-5" data-node-id="2889:10975">
      <div className="flex flex-col gap-2">
        <h3
          className="m-0 font-inter text-[18px] font-medium leading-6 tracking-[-0.216px] text-white"
          data-node-id="2889:11075"
        >
          Your competition access
        </h3>
        <p
          className="m-0 font-inter text-[14px] font-normal leading-5 tracking-[-0.056px] text-[rgba(255,255,255,0.72)]"
          data-node-id="2889:11052"
        >
          Log in to the demo account to participate in our competition
        </p>
      </div>

      <div className="flex w-full flex-col gap-4" data-node-id="2889:10928">
        <TradingCredentialPlate
          label="Login"
          value={hasLogin ? loginValue : null}
          field="login"
          copiedField={copiedField}
          onCopy={onCopy}
          nodeId="2889:10929"
        />
        <TradingCredentialPlate
          label="Password"
          value={hasLogin ? passwordValue : null}
          field="password"
          copiedField={copiedField}
          onCopy={onCopy}
          nodeId="2889:10940"
        />
      </div>

      {actionUrl && hasLogin ? (
        <a
          href={actionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[42px] w-full items-center justify-center rounded-[8px] bg-white px-6 font-inter text-[17px] font-semibold leading-6 tracking-[-0.204px] text-[#1a1a1f] no-underline transition-opacity hover:opacity-85"
          data-node-id="2889:11068"
        >
          Start trading
        </a>
      ) : null}
    </div>
  )
}

function TradingCredentialPlate({
  label,
  value,
  field,
  copiedField,
  onCopy,
  nodeId,
}: {
  label: string
  value: string | null
  field: string
  copiedField: string | null
  onCopy: (value: string, field: string) => void
  nodeId?: string
}) {
  const canCopy = Boolean(value)

  return (
    <button
      type="button"
      disabled={!canCopy}
      className="flex h-[48px] w-full items-center justify-between gap-2 overflow-hidden rounded-[8px] border-0 bg-[rgba(79,79,89,0.26)] py-2 pl-4 pr-3 text-left disabled:cursor-default"
      onClick={() => {
        if (value) void onCopy(value, field)
      }}
      data-node-id={nodeId}
    >
      <span
        className={`min-w-0 flex-1 truncate font-inter text-[16px] font-normal leading-6 tracking-[-0.128px] ${
          canCopy ? 'text-[rgba(255,255,255,0.56)]' : 'text-[#a4a4b2]'
        }`}
      >
        {value || label}
      </span>
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center ${canCopy ? 'opacity-100' : 'opacity-40'}`}>
        {copiedField === field ? <CopiedIcon size={20} /> : <CopyIcon size={20} />}
      </span>
    </button>
  )
}

function CopyIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M8 4V4C8 3.44772 8.44772 3 9 3H19C19.5523 3 20 3.44772 20 4V16C20 16.5523 19.5523 17 19 17H19"
        stroke="rgba(255,255,255,0.56)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect x="4" y="7" width="12" height="14" rx="1" stroke="rgba(255,255,255,0.56)" strokeWidth="1.5" />
    </svg>
  )
}

function CopiedIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 13L9 17L19 7" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function QuestionIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="6.5" stroke="rgba(255,255,255,0.56)" strokeWidth="1" />
      <path
        d="M6.5 6.5C6.5 5.67 7.17 5 8 5C8.83 5 9.5 5.67 9.5 6.5C9.5 7.17 9.04 7.73 8.41 7.93C8.17 8.01 8 8.23 8 8.48V9"
        stroke="rgba(255,255,255,0.56)"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="8" cy="11" r="0.5" fill="rgba(255,255,255,0.56)" />
    </svg>
  )
}
