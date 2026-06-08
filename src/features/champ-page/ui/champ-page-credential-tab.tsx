'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import type { Competition } from '@/entities/competition/types'

interface Credential {
  apiKey?: string | null
  login?: string | null
  password?: string | null
  assignedAt?: string | null
}

type CredentialStatus = 'none' | 'pending' | 'assigned'

interface ChampPageCredentialTabProps {
  competition: Competition
  refreshKey?: number
}

export function ChampPageCredentialTab({ competition, refreshKey }: ChampPageCredentialTabProps) {
  const { status: authStatus } = useSession()
  const [credential, setCredential] = useState<Credential | null>(null)
  const [credentialStatus, setCredentialStatus] = useState<CredentialStatus>('none')
  const [isLoading, setIsLoading] = useState(true)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const competitionType = competition.competitionType
  const isAlgo = competitionType === 'algo'

  const loadCredential = useCallback(async () => {
    if (authStatus !== 'authenticated') {
      setIsLoading(false)
      return
    }
    try {
      const res = await fetch(`/api/competitions/${competition.id}/credentials`)
      if (!res.ok) {
        setIsLoading(false)
        return
      }
      const data = (await res.json()) as {
        credential: Credential | null
        status: CredentialStatus
      }
      setCredential(data.credential)
      setCredentialStatus(data.status)
    } catch {
      /* ignore */
    } finally {
      setIsLoading(false)
    }
  }, [authStatus, competition.id, refreshKey])

  useEffect(() => {
    void loadCredential()
  }, [loadCredential])

  const handleCopy = async (value: string, field: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch {
      /* ignore */
    }
  }

  if (isLoading) {
    return (
      <div className="cred-tab">
        <p className="cred-loading">Loading...</p>
        <style jsx>{credentialStyles}</style>
      </div>
    )
  }

  const hasCredential = credentialStatus === 'assigned' && credential

  if (authStatus !== 'authenticated') {
    return (
      <div className="cred-tab">
        <div className="cred-header">
          <h2 className="cred-title">Your competition access</h2>
          <p className="cred-subtitle">
            {isAlgo
              ? 'Your API token for the competition is shown below'
              : 'Log in to the demo account to participate in our competition'}
          </p>
        </div>
        <p className="cred-hint">Register for the competition to get access</p>
        <style jsx>{credentialStyles}</style>
      </div>
    )
  }

  if (credentialStatus === 'none' && !credential) {
    return (
      <div className="cred-tab">
        <div className="cred-header">
          <h2 className="cred-title">Your competition access</h2>
          <p className="cred-subtitle">
            {isAlgo
              ? 'Your API token for the competition is shown below'
              : 'Log in to the demo account to participate in our competition'}
          </p>
        </div>
        <p className="cred-hint">Register for the competition to get access</p>
        <style jsx>{credentialStyles}</style>
      </div>
    )
  }

  if (credentialStatus === 'pending') {
    return (
      <div className="cred-tab">
        <div className="cred-header">
          <h2 className="cred-title">Your competition access</h2>
          <p className="cred-subtitle">
            Your application has been accepted. Access will be granted shortly.
          </p>
        </div>
        <style jsx>{credentialStyles}</style>
      </div>
    )
  }

  return (
    <div className="cred-tab">
      <div className="cred-header">
        <h2 className="cred-title">Your competition access</h2>
        <p className="cred-subtitle">
          {isAlgo
            ? 'Your API token for the competition is shown below'
            : 'Log in to the demo account to participate in our competition'}
        </p>
      </div>

      <div className="cred-fields">
        {isAlgo && credential?.apiKey ? (
          <>
            <div className="cred-input-row cred-input-row--wide">
              <span className="cred-input-value">{credential.apiKey}</span>
              <button
                type="button"
                className="cred-copy-btn"
                onClick={() => handleCopy(credential.apiKey!, 'apiKey')}
                title="Copy"
              >
                {copiedField === 'apiKey' ? <CopiedIcon /> : <CopyIcon />}
              </button>
            </div>
            <div className="cred-help-row">
              <span className="cred-help-text">What is an API token</span>
              <span className="cred-help-icon">
                <QuestionIcon />
              </span>
            </div>
          </>
        ) : null}

        {!isAlgo && credential?.login ? (
          <>
            <div className="cred-input-row cred-input-row--compact">
              <div className="cred-input-left">
                <span className="cred-input-label">Login</span>
                <span className="cred-input-value">{credential.login}</span>
              </div>
              <button
                type="button"
                className="cred-copy-btn"
                onClick={() => handleCopy(credential.login!, 'login')}
                title="Copy"
              >
                {copiedField === 'login' ? <CopiedIcon /> : <CopyIcon />}
              </button>
            </div>
            <div className="cred-input-row cred-input-row--compact">
              <div className="cred-input-left">
                <span className="cred-input-label">Password</span>
                <span className="cred-input-value">{credential.password}</span>
              </div>
              <button
                type="button"
                className="cred-copy-btn"
                onClick={() => handleCopy(credential.password!, 'password')}
                title="Copy"
              >
                {copiedField === 'password' ? <CopiedIcon /> : <CopyIcon />}
              </button>
            </div>
          </>
        ) : null}
      </div>

      {competition.credentialActionUrl ? (
        <div className="cred-action">
          <a
            href={competition.credentialActionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cred-btn"
          >
            {isAlgo ? 'Enter API token' : 'Start trading'}
          </a>
        </div>
      ) : null}

      <style jsx>{credentialStyles}</style>
    </div>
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

function CopiedIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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

const credentialStyles = `
  .cred-tab {
    display: flex;
    flex-direction: column;
    gap: 30px;
    align-items: flex-start;
    width: 100%;
  }

  .cred-header {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

  .cred-title {
    margin: 0;
    color: #fff;
    font-family: Inter, sans-serif;
    font-size: 28px;
    font-weight: 500;
    line-height: 32px;
    letter-spacing: -0.504px;
  }

  .cred-subtitle {
    margin: 0;
    max-width: 515px;
    color: rgba(255, 255, 255, 0.72);
    font-family: Inter, sans-serif;
    font-size: 15px;
    font-weight: 400;
    line-height: 22px;
    letter-spacing: -0.09px;
  }

  .cred-loading {
    margin: 0;
    color: rgba(255, 255, 255, 0.56);
    font-family: Inter, sans-serif;
    font-size: 16px;
    line-height: 24px;
  }

  .cred-hint {
    margin: 0;
    color: rgba(255, 255, 255, 0.56);
    font-family: Inter, sans-serif;
    font-size: 16px;
    font-weight: 400;
    line-height: 24px;
  }

  .cred-fields {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

  .cred-input-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 320px;
    padding: 16px 12px 16px 16px;
    background: rgba(79, 79, 89, 0.26);
    border-radius: 8px;
    box-sizing: border-box;
    gap: 8px;
    overflow: hidden;
  }

  .cred-input-row--wide {
    width: 100%;
    background: #2f2f37;
  }

  .cred-input-row--compact {
    width: 320px;
    background: #2f2f37;
    padding: 8px 12px 8px 16px;
  }

  .cred-input-left {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }

  .cred-input-label {
    color: #a4a4b2;
    font-family: Inter, sans-serif;
    font-size: 12px;
    font-weight: 400;
    line-height: 16px;
    letter-spacing: -0.06px;
  }

  .cred-input-value {
    color: rgba(255, 255, 255, 0.56);
    font-family: Inter, sans-serif;
    font-size: 16px;
    font-weight: 400;
    line-height: 24px;
    letter-spacing: -0.128px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
    min-width: 0;
  }

  .cred-copy-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    padding: 0;
    margin: 0;
    border: none;
    background: transparent;
    cursor: pointer;
    opacity: 0.8;
    transition: opacity 0.2s ease;
  }

  .cred-copy-btn:hover {
    opacity: 1;
  }

  .cred-help-row {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .cred-help-text {
    color: rgba(255, 255, 255, 0.56);
    font-family: Inter, sans-serif;
    font-size: 16px;
    font-weight: 400;
    line-height: 24px;
    letter-spacing: -0.2px;
  }

  .cred-help-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
  }

  .cred-pending-text {
    margin: 0;
    color: rgba(255, 255, 255, 0.56);
    font-family: Inter, sans-serif;
    font-size: 16px;
    font-weight: 400;
    line-height: 24px;
  }

  .cred-action {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .cred-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 16px 32px;
    border: none;
    border-radius: 8px;
    background: #fff;
    color: #1a1a1f;
    font-family: Inter, sans-serif;
    font-size: 17px;
    font-weight: 600;
    line-height: 24px;
    letter-spacing: -0.204px;
    text-align: center;
    white-space: nowrap;
    cursor: pointer;
    text-decoration: none;
    transition: opacity 0.2s ease;
    box-sizing: border-box;
  }

  .cred-btn:hover {
    opacity: 0.85;
  }

  .cred-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (max-width: 767px) {
    .cred-title {
      font-size: 22px;
      line-height: 26px;
    }

    .cred-subtitle {
      font-size: 14px;
      line-height: 20px;
    }

    .cred-input-row {
      width: 100%;
    }

    .cred-input-row--wide {
      width: 100%;
    }

    .cred-input-row--compact {
      width: 100%;
    }

    .cred-btn {
      width: 100%;
      padding: 14px 24px;
      font-size: 16px;
    }
  }
`
