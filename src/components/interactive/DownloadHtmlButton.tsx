import React, { useState } from 'react';
import { Download, Check, Loader2 } from 'lucide-react';

type DownloadState = 'idle' | 'loading' | 'done' | 'error';

const makeAbsoluteUrl = (value: string, base: string): string => {
  try {
    return new URL(value, base).href;
  } catch {
    return value;
  }
};

const rewriteCssUrls = (css: string, cssUrl: string): string =>
  css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (full, _quote: string, rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (
      !trimmed ||
      trimmed.startsWith('data:') ||
      trimmed.startsWith('http:') ||
      trimmed.startsWith('https:') ||
      trimmed.startsWith('blob:') ||
      trimmed.startsWith('#')
    ) {
      return full;
    }
    return `url("${makeAbsoluteUrl(trimmed, cssUrl)}")`;
  });

export const buildStandaloneHtml = async (): Promise<string> => {
  const pageUrl = new URL(window.location.pathname, window.location.origin).href;
  const canFetch = window.location.protocol !== 'file:';
  let htmlSource: string | null = null;

  if (canFetch) {
    try {
      const response = await fetch(pageUrl, {
        headers: { Accept: 'text/html' },
        credentials: 'same-origin',
      });
      if (response.ok) {
        const text = await response.text();
        if (text.includes('<html')) htmlSource = text;
      }
    } catch {
      // fall back to serializing the current document below
    }
  }

  const doc = new DOMParser().parseFromString(
    htmlSource ?? `<!DOCTYPE html>\n${document.documentElement.outerHTML}`,
    'text/html'
  );

  doc.querySelectorAll('[data-download-html-toolbar]').forEach((el) => el.remove());

  const theme = document.documentElement.getAttribute('data-theme');
  if (theme) doc.documentElement.setAttribute('data-theme', theme);

  doc
    .querySelectorAll('script, link[rel="modulepreload"], link[rel="prefetch"]')
    .forEach((el) => el.remove());

  const styleLinks = Array.from(doc.querySelectorAll('link[rel~="stylesheet"]'));
  await Promise.all(
    styleLinks.map(async (link) => {
      const href = link.getAttribute('href');
      if (!href) return;
      const absCssUrl = makeAbsoluteUrl(href, pageUrl);
      if (canFetch) {
        try {
          const response = await fetch(absCssUrl, { credentials: 'same-origin' });
          if (response.ok) {
            const cssText = rewriteCssUrls(await response.text(), absCssUrl);
            const style = doc.createElement('style');
            const media = link.getAttribute('media');
            if (media && media !== 'all') style.setAttribute('media', media);
            style.textContent = cssText;
            link.replaceWith(style);
            return;
          }
        } catch {
          // fall through to keeping an absolute stylesheet link
        }
      }
      link.setAttribute('href', absCssUrl);
    })
  );

  doc.querySelectorAll('astro-island').forEach((island) => {
    const parent = island.parentNode;
    if (!parent) return;
    while (island.firstChild) parent.insertBefore(island.firstChild, island);
    parent.removeChild(island);
  });

  doc
    .querySelectorAll('a[href], area[href], img[src], link[href], source[src], iframe[src]')
    .forEach((el) => {
      for (const attr of ['href', 'src']) {
        const value = el.getAttribute(attr);
        if (!value || /^(https?:|mailto:|tel:|data:|blob:|#|javascript:)/i.test(value)) continue;
        el.setAttribute(attr, makeAbsoluteUrl(value, pageUrl));
      }
    });

  doc.querySelectorAll('[srcset]').forEach((el) => {
    const srcset = el.getAttribute('srcset');
    if (!srcset) return;
    const rewritten = srcset
      .split(',')
      .map((part) => {
        const trimmed = part.trim();
        if (!trimmed) return trimmed;
        const [urlPart, ...descriptors] = trimmed.split(/\s+/);
        return [makeAbsoluteUrl(urlPart, pageUrl), ...descriptors].join(' ');
      })
      .join(', ');
    el.setAttribute('srcset', rewritten);
  });

  if (!doc.querySelector('meta[charset]')) {
    const meta = doc.createElement('meta');
    meta.setAttribute('charset', 'utf-8');
    doc.head.prepend(meta);
  }

  return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
};

export const DownloadHtmlButton: React.FC = () => {
  const [state, setState] = useState<DownloadState>('idle');
  const [message, setMessage] = useState('');

  const handleClick = async () => {
    if (state === 'loading') return;
    setState('loading');
    setMessage('正在内嵌样式并生成静态文件…');
    try {
      const html = await buildStandaloneHtml();
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = 'compiler-10-exam-focus.html';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);

      setState('done');
      setMessage('已下载 compiler-10-exam-focus.html，双击即可离线阅读');
      window.setTimeout(() => {
        setState('idle');
        setMessage('');
      }, 6000);
    } catch (error) {
      setState('error');
      setMessage('下载失败，请检查网络连接后重试');
      console.error('Export static HTML failed:', error);
    }
  };

  return (
    <div
      data-download-html-toolbar="true"
      className="not-content !my-4 flex flex-wrap items-center gap-3"
    >
      <button
        type="button"
        onClick={handleClick}
        disabled={state === 'loading'}
        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-900 shadow-sm transition-colors hover:bg-gray-50 disabled:cursor-wait disabled:opacity-70 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
        style={{ borderColor: 'var(--sl-color-gray-5)' }}
      >
        {state === 'loading' ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : state === 'done' ? (
          <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        ) : (
          <Download
            className="h-4 w-4"
            style={{ color: state === 'error' ? undefined : 'var(--sl-color-accent)' }}
            aria-hidden="true"
          />
        )}
        <span>{state === 'loading' ? '正在生成静态 HTML…' : '下载本页 HTML（离线可读）'}</span>
      </button>
      {message ? (
        <span
          role="status"
          className="text-xs text-gray-600 dark:text-gray-300"
        >
          {message}
        </span>
      ) : null}
    </div>
  );
};

export default DownloadHtmlButton;
