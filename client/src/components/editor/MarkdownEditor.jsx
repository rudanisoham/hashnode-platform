export default function MarkdownEditor({ value, onChange }) {
  return (
    <textarea
      className="markdown-editor"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={'Write your post in Markdown...\n\n```js\nconsole.log("Hello, Hashnode!")\n```'}
      aria-label="Markdown content"
    />
  );
}
