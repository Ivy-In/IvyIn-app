// Headlines are set in one style from the first word to the last. The props stay so every caller keeps working.
export function Words({ text }: { text: string; accent?: boolean }) {
  return <>{text}</>;
}
