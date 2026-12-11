const EMOJI_PATTERN =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{FE0E}\u{FE0F}\u{200D}\u{20E3}]/gu;

export function stripEmoji(value: string | undefined | null): string {
  if (!value) return '';
  return value.replace(EMOJI_PATTERN, '').replace(/\s{2,}/g, ' ').trim();
}
