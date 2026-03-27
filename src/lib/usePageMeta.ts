import { useEffect } from "react";

/**
 * Sets the document title and meta description for the current page.
 * Call at the top of each page component.
 */
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title;

    let metaDesc = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    if (description) {
      metaDesc.setAttribute("content", description);
    }
  }, [title, description]);
}
