import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div
      className={cn(
        "prose prose-sm max-w-none break-words text-foreground dark:prose-invert",
        "prose-headings:font-display prose-headings:text-foreground prose-h2:mt-6 prose-h2:mb-2 prose-h2:text-base prose-h2:first:mt-0",
        "prose-p:leading-relaxed prose-strong:text-foreground prose-a:text-primary prose-li:my-1",
        "prose-code:rounded prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:font-normal prose-code:before:content-none prose-code:after:content-none",
        "prose-pre:bg-muted prose-pre:text-foreground prose-blockquote:border-primary/40 prose-blockquote:font-normal prose-blockquote:text-foreground",
        "[&_blockquote_p]:before:content-none [&_blockquote_p]:after:content-none",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
