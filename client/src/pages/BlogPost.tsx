import { useAppData } from "@/contexts/DataContext";
import { useParams } from "wouter";
import NotFound from "./NotFound";
import { RichTextContent } from "@/components/RichText";
import { resolveAssetPath } from "@/lib/pathUtils";

export default function BlogPost() {
  const { slug } = useParams();
  const { content } = useAppData();
  const blogConfig = content.blog || {};
  const posts = blogConfig.posts || [];
  const post = posts.find((p: any) => p.slug === slug && p.status !== "draft");

  if (!post) {
    return <NotFound />;
  }

  // Define common styles as objects to simplify JSX and avoid syntax errors
  const sectionStyle = {
    padding: "clamp(40px, 8vw, 80px) 0",
    borderBottom: "1px solid var(--color-border)",
  };
  const containerStyle = {
    maxWidth: "800px",
    margin: "0 auto",
    padding: "0 var(--spacing-md)",
  };

  const titleStyle = {
    fontSize: "clamp(2rem, 5vw, 3rem)",
    fontWeight: "800",
    marginBottom: "12px",
    color: "var(--color-text)",
    fontFamily: "'Space Grotesk', sans-serif",
    lineHeight: "1.2",
    whiteSpace: "normal" as "normal",
    overflow: "visible" as "visible",
    textOverflow: "clip" as "clip",
  };

  const dateStyle = {
    fontSize: "clamp(1rem, 2vw, 1.25rem)",
    color: "var(--color-text-secondary)",
  };

  const imageStyle = {
    width: "100%",
    height: "auto",
    objectFit: "cover" as "cover",
    borderRadius: "var(--radius-lg)",
    marginBottom: "clamp(20px, 4vw, 40px)",
  };

  return (
    <div
      style={{
        backgroundColor: "var(--color-bg)",
        color: "var(--color-text)",
        minHeight: "100vh",
      }}
    >
      <section
        style={{
          ...sectionStyle,
          backgroundColor: "var(--color-bg-secondary)",
        }}
      >
        <div className="container">
          <div style={containerStyle}>
            <h1 style={titleStyle}>{post.title}</h1>
            <p style={dateStyle}>{post.date}</p>
            {((post.showAuthor && post.author) ||
              (post.showReadTime && post.readTime)) && (
              <p
                style={{
                  ...dateStyle,
                  fontSize: "clamp(0.85rem, 1.8vw, 1rem)",
                  marginBottom: 0,
                }}
              >
                {post.showAuthor && post.author && (
                  <span>
                    {blogConfig.articleMetaLabels?.authorPrefix || "By"}{" "}
                    {post.author}
                  </span>
                )}
                {post.showAuthor &&
                  post.author &&
                  post.showReadTime &&
                  post.readTime && <span> · </span>}
                {post.showReadTime && post.readTime && (
                  <span>
                    {blogConfig.articleMetaLabels?.readTimePrefix ||
                      "Reading time:"}{" "}
                    {post.readTime}
                  </span>
                )}
              </p>
            )}
          </div>
        </div>
      </section>

      <section
        style={{
          ...sectionStyle,
          backgroundColor: "var(--color-bg)",
          borderBottom: "none",
        }}
      >
        <div className="container">
          <div style={containerStyle}>
            {post.image && (
              <img
                src={resolveAssetPath(post.image)}
                alt={post.title}
                style={imageStyle}
              />
            )}
            <RichTextContent
              content={post.content || ""}
              className="blog-content"
              copyCodeLabel={blogConfig.copyCodeLabel || "Copy code"}
              copiedCodeLabel={blogConfig.copiedCodeLabel || "Copied"}
            />
            {post.attachmentPdf &&
              (() => {
                const media = String(post.attachmentPdf);
                const url = resolveAssetPath(media);
                const isImage = /\.(jpe?g|png|webp|gif)(?:[?#].*)?$/i.test(
                  media,
                );
                const isDocx = /\.docx(?:[?#].*)?$/i.test(media);
                return isImage ? (
                  <figure className="mt-8">
                    <img
                      src={url}
                      alt={`${post.title} attachment`}
                      loading="lazy"
                      className="max-h-[32rem] w-full rounded-xl border border-[var(--color-border)] object-contain"
                    />
                    <figcaption className="mt-2 text-sm text-[var(--color-text-secondary)]">
                      Attached image ·{" "}
                      <a href={url} target="_blank" rel="noreferrer">
                        open full size
                      </a>
                    </figcaption>
                  </figure>
                ) : (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-4 py-3 font-semibold text-[var(--color-primary)] no-underline hover:opacity-80"
                  >
                    {isDocx
                      ? "Download the attached DOCX"
                      : "Download the attached PDF"}
                  </a>
                );
              })()}
          </div>
        </div>
      </section>
    </div>
  );
}
