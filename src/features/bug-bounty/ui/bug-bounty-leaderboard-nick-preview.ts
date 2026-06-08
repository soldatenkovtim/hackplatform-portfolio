const NICK_PREVIEW_MAX = 15;

/** Nickname at преatью: не больше 15 characters, затем «...». */
export function formatLeaderboardNicknameForPreview(displayName: string): string {
  const trimmed = displayName.trim();
  const chars = [...trimmed];
  if (chars.length <= NICK_PREVIEW_MAX) return trimmed;
  return `${chars.slice(0, NICK_PREVIEW_MAX).join('')}...`;
}
