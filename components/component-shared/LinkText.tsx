export default function LinkText({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s<>"]+)/g).map((part, i) => {
    if (i % 2 === 0) return part;
    const url = part.replace(/[.,;:!?)\]}']+$/, "");
    return (
      <span key={i}>
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800 break-all">{url}</a>
        {part.slice(url.length)}
      </span>
    );
  });
}
