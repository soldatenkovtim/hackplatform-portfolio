'use client'

import type { CompetitionType } from '@/entities/competition/types'

export interface ProfileCompetitionCredential {
  apiKey?: string | null
  login?: string | null
  password?: string | null
}

interface ProfileCompetitionCredentialMobileProps {
  competitionId: string
  competitionType?: CompetitionType | null
  status: string
  credential: ProfileCompetitionCredential | null
  copiedFieldKey: string | null
  onCopy: (value: string, fieldKey: string) => void
}

function resolveIsAlgo(
  competitionType: CompetitionType | null | undefined,
): boolean {
  if (competitionType === 'algo') return true
  return false
}

export function ProfileCompetitionCredentialMobile({
  competitionId,
  competitionType,
  status,
  credential,
  copiedFieldKey,
  onCopy,
}: ProfileCompetitionCredentialMobileProps) {
  const isAlgo = resolveIsAlgo(competitionType)

  if (!competitionType || status !== 'assigned' || !credential) return null

  return (
    <div className="profile-cred" data-node-id={isAlgo ? '3046:8443' : '3050:8126'}>
      {isAlgo && credential.apiKey ? (
        <CredentialRow
          label="API токен"
          value={credential.apiKey}
          fieldKey={`${competitionId}-apiKey`}
          copiedFieldKey={copiedFieldKey}
          onCopy={onCopy}
        />
      ) : null}

      {!isAlgo && credential.login ? (
        <>
          <CredentialRow
            label="Логин"
            value={credential.login}
            fieldKey={`${competitionId}-login`}
            copiedFieldKey={copiedFieldKey}
            onCopy={onCopy}
          />
          <CredentialRow
            label="Пароль"
            value={credential.password ?? ''}
            fieldKey={`${competitionId}-password`}
            copiedFieldKey={copiedFieldKey}
            onCopy={onCopy}
          />
        </>
      ) : null}

      <style jsx>{profileCredStyles}</style>
    </div>
  )
}

function CredentialRow({
  label,
  value,
  fieldKey,
  copiedFieldKey,
  onCopy,
}: {
  label: string
  value: string
  fieldKey: string
  copiedFieldKey: string | null
  onCopy: (value: string, fieldKey: string) => void
}) {
  if (!value) return null

  return (
    <button
      type="button"
      className="profile-cred-row"
      onClick={() => onCopy(value, fieldKey)}
      title="Скопировать"
    >
      <span className="profile-cred-value">{value || label}</span>
      <span className="profile-cred-copy-icon">
        {copiedFieldKey === fieldKey ? <CopiedIcon /> : <CopyIcon />}
      </span>
    </button>
  )
}

function CopyIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M8 4V4C8 3.44772 8.44772 3 9 3H19C19.5523 3 20 3.44772 20 4V16C20 16.5523 19.5523 17 19 17H19"
        stroke="rgba(255,255,255,0.56)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect
        x="4"
        y="7"
        width="12"
        height="14"
        rx="1"
        stroke="rgba(255,255,255,0.56)"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function CopiedIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M5 13L9 17L19 7"
        stroke="#4ade80"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const profileCredStyles = `
  .profile-cred {
    position: relative;
    z-index: 10;
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
    box-sizing: border-box;
  }

  .profile-cred-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    height: 48px;
    padding: 8px 12px 8px 16px;
    border: none;
    border-radius: 8px;
    background: rgba(79, 79, 89, 0.26);
    color: rgba(255, 255, 255, 0.56);
    cursor: pointer;
    box-sizing: border-box;
    text-align: left;
  }

  .profile-cred-value {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: Inter, sans-serif;
    font-size: 16px;
    font-weight: 400;
    line-height: 24px;
    letter-spacing: -0.128px;
  }

  .profile-cred-copy-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 20px;
    height: 20px;
  }
`
