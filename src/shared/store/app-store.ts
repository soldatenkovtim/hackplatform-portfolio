/**
 * Заглушка collab store: bug bounty tab bar читает флаги модалок miniapp.
 * В HackPlatform эти экраны не используются — всегда false.
 */
export function useAppStore(): {
  isScheduleModalOpen: boolean
  showQRScanner: boolean
  isChatInputFocused: boolean
  completeBugBountyVisit: () => void
} {
  return {
    isScheduleModalOpen: false,
    showQRScanner: false,
    isChatInputFocused: false,
    completeBugBountyVisit: () => {},
  }
}
