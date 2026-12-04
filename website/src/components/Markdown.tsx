import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { resolveLink, resolveSrc, type Doc } from "@/lib/content";

// Raw HTML is allowed because the notes are the repo owner's own trusted files.
export function Markdown({ doc }: { doc: Doc }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        a: ({ href, children }) => {
          const to = resolveLink(doc.lang, doc.dir, href ?? "");
          if (to === null) return <span>{children}</span>;
          if (/^[a-z][a-z0-9+.-]*:/i.test(to)) {
            return (
              <a href={to} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            );
          }
          if (to.startsWith("/content/") || to.startsWith("#")) return <a href={to}>{children}</a>;
          return <Link href={to}>{children}</Link>;
        },
        img: ({ src, alt }) => {
          const url = resolveSrc(doc.dir, typeof src === "string" ? src : "");
          if (url === null) return null;
          // eslint-disable-next-line @next/next/no-img-element -- repo images of unknown size, served as-is
          return <img src={url} alt={alt ?? ""} loading="lazy" />;
        },
        table: ({ children }) => (
          <div className="overflow-x-auto">
            <table>{children}</table>
          </div>
        ),
      }}
    >
      {doc.body}
    </ReactMarkdown>
  );
}
