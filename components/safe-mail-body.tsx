"use client";

import DOMPurify from "isomorphic-dompurify";

type SafeMailBodyProps = {
  html?: string;
  text?: string;
};

export function SafeMailBody({ html, text }: SafeMailBodyProps) {
  if (html) {
    const sanitizedHtml = DOMPurify.sanitize(html, {
      USE_PROFILES: { html: true },
    });

    return <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />;
  }

  return <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>{text || "该邮件暂无可展示内容"}</pre>;
}
