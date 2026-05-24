export function linkifyBareUrls(markdown: string): string {
  return markdown.replace(
    /(?<!\]\()(?<!["'=])\b((?:https?:\/\/|www\.)[^\s<>()]+[^\s<>().,!?;:])/gi,
    (url) => {
      const href = url.startsWith('www.') ? `https://${url}` : url;
      return `[${url}](${href})`;
    },
  );
}
