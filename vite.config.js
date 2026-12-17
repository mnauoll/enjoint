import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { codeInspectorPlugin } from "code-inspector-plugin";
import { defineConfig } from "vite";

function inspectorRichCopyPlugin() {
  const script = `
(() => {
  function cssEscape(value) {
    return typeof CSS !== "undefined" && CSS.escape
      ? CSS.escape(value)
      : String(value).replace(/([ !"#$%&'()*+,./:;<=>?@[\\\\\\]^\`{|}~])/g, "\\\\$1");
  }

  function attrEscape(value) {
    return String(value).replace(/\\\\/g, "\\\\\\\\").replace(/"/g, '\\\\"');
  }

  function buildDomSelector(node) {
    if (!(node instanceof Element)) return "";
    const parts = [];
    let current = node;
    while (current && current.nodeType === 1 && current !== document.documentElement) {
      const tag = current.tagName.toLowerCase();
      if (current === document.body) {
        parts.unshift("body");
        break;
      }
      if (current.id) {
        const idSelector = "#" + cssEscape(current.id);
        if (document.querySelectorAll(idSelector).length === 1) {
          parts.unshift(tag + idSelector);
          break;
        }
      }
      let segment = tag;
      const ariaLabel = current.getAttribute("aria-label");
      const nameAttr = current.getAttribute("name");
      const roleAttr = current.getAttribute("role");
      if (ariaLabel && ariaLabel.length <= 48) {
        segment += '[aria-label="' + attrEscape(ariaLabel) + '"]';
      } else if (nameAttr && nameAttr.length <= 48) {
        segment += '[name="' + attrEscape(nameAttr) + '"]';
      } else if (roleAttr && roleAttr.length <= 32) {
        segment += '[role="' + attrEscape(roleAttr) + '"]';
      }
      const parent = current.parentElement;
      if (parent) {
        const sameTagSiblings = Array.from(parent.children).filter(
          (child) => child.tagName === current.tagName
        );
        if (sameTagSiblings.length > 1) {
          const index = sameTagSiblings.indexOf(current) + 1;
          segment += ":nth-of-type(" + index + ")";
        }
      }
      parts.unshift(segment);
      current = parent;
    }
    return parts.join(" > ");
  }

  function patchInspector(inspector) {
    if (!inspector || inspector.__richCopyPatched) return false;
    inspector.__richCopyPatched = true;
    inspector.copyCode = function () {
      const info = this.element || {};
      const domNode = info.element || this.targetNode || null;
      const domPath = buildDomSelector(domNode) || (info.name ? "<" + info.name + ">" : "unknown");
      const loc = [info.path, info.line, info.column].filter((v) => v !== undefined && v !== "").join(":");
      const componentLine = loc
        ? (info.name ? loc + " (<" + info.name + ">)" : loc)
        : "unknown";
      const text = [
        "URL: " + window.location.href,
        "DOM: " + domPath,
        "Component: " + componentLine,
      ].join("\\n");
      this.copyToClipboard(text);
    };
    return true;
  }

  if (!patchInspector(document.querySelector("code-inspector-component"))) {
    const observer = new MutationObserver(() => {
      if (patchInspector(document.querySelector("code-inspector-component"))) {
        observer.disconnect();
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
`;

  return {
    name: "enjoint-inspector-rich-copy",
    apply: "serve",
    transformIndexHtml() {
      return [
        {
          tag: "script",
          attrs: { type: "module" },
          children: script,
          injectTo: "body",
        },
      ];
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    codeInspectorPlugin({
      bundler: "vite",
      showSwitch: true,
      pathType: "relative",
      behavior: {
        locate: false,
        copy: true,
      },
    }),
    inspectorRichCopyPlugin(),
    react(),
    tailwindcss(),
  ],
});
