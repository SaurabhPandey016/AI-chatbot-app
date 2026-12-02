"use client";

import {
  Children,
  isValidElement,
  type ReactNode,
} from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

// Highlighting wraps code tokens in nested elements; flatten them for clipboard text.
function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  return Children.toArray(node)
    .map((child) =>
      isValidElement<{ children?: ReactNode }>(child)
        ? getNodeText(child.props.children)
        : typeof child === "string" || typeof child === "number"
          ? String(child)
          : "",
    )
    .join("");
}

function getLanguage(children: ReactNode): string {
  const codeElement = Children.toArray(children).find((child) =>
    isValidElement<{ className?: string }>(child),
  );
  const className = codeElement && isValidElement<{ className?: string }>(codeElement)
    ? codeElement.props.className
    : undefined;
  const language = className?.match(/language-([\w-]+)/i)?.[1];

  return language ?? "text";
}

function CodeBlock({ children }: { children: ReactNode }) {
  const { copied, copy } = useCopyToClipboard();
  const language = getLanguage(children);

  return (
    <div className="markdown-code-block">
      <div className="markdown-code-header">
        <span className="font-mono text-xs">{language}</span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-7 px-2 text-xs"
          aria-label={copied ? "Code copied" : "Copy code"}
          onClick={() => void copy(getNodeText(children))}
        >
          {copied ? (
            <Check aria-hidden="true" className="size-3.5" />
          ) : (
            <Copy aria-hidden="true" className="size-3.5" />
          )}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="markdown-code-content">{children}</pre>
    </div>
  );
}

const markdownComponents: Components = {
  a: ({ href, children, ...props }) => (
    <a
      {...props}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
};

export function MarkdownMessage({
  content,
  isStreaming = false,
}: {
  content: string;
  isStreaming?: boolean;
}) {
  return (
    <div
      className="markdown-content break-words"
      aria-live={isStreaming ? "polite" : undefined}
      aria-atomic={isStreaming ? false : undefined}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
