// Pure-React renderer for inline backtick code spans without dangerouslySetInnerHTML.
// Splits strings on `code` segments and renders them as styled <code> elements.

const CODE_SPAN_RE = /(`[^`]+`)/g;

export default function InlineCodeText({ text }) {
  if (!text || !text.includes('`')) {
    return text;
  }
  const parts = String(text).split(CODE_SPAN_RE);
  return parts.map((part, index) => {
    if (part.length >= 2 && part.startsWith('`') && part.endsWith('`')) {
      return (
        <code className="inline-code mono" key={index}>
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
