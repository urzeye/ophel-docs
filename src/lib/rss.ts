import {
  getChangelogReleases,
  type ChangelogBlock,
  type ChangelogBullet,
  type ChangelogRelease,
  type ChangelogSection,
} from './changelog';

const SITE_ORIGIN = 'https://ophel.app';
const RSS_MAX_ITEMS = 30;
const INVALID_XML_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

function sanitizeXmlText(text: string): string {
  return text.replace(INVALID_XML_CHARS_RE, '');
}

function escapeXml(text: string): string {
  return sanitizeXmlText(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapCdata(html: string): string {
  return `<![CDATA[${sanitizeXmlText(html).replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
}

function stripUiClasses(html: string): string {
  return html
    .replace(/\s+class="[^"]*"/g, '')
    .replace(/\s+target="_blank"/g, '')
    .replace(/\s+rel="noopener noreferrer"/g, '');
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function renderBulletsHtml(items: ChangelogBullet[]): string {
  const lis = items.map((item) => {
    const nested =
      item.children && item.children.length > 0 ? renderBulletsHtml(item.children) : '';
    return `<li>${stripUiClasses(item.html)}${nested}</li>`;
  });
  return `<ul>${lis.join('')}</ul>`;
}

function renderBlockHtml(block: ChangelogBlock): string {
  switch (block.type) {
    case 'list':
      return renderBulletsHtml(block.items);
    case 'subheading':
      return `<h4>${escapeXml(block.text)}</h4>`;
    case 'paragraph':
      return `<p>${stripUiClasses(block.html)}</p>`;
    case 'blockquote':
      return `<blockquote><p>${stripUiClasses(block.html)}</p></blockquote>`;
    case 'notice':
      return `<blockquote><p><strong>${escapeXml(block.label)}:</strong> ${stripUiClasses(block.html)}</p></blockquote>`;
    case 'image':
      return `<p><img src="${escapeXml(block.src)}" alt="${escapeXml(block.alt)}" /></p>`;
  }
}

function renderSectionHtml(section: ChangelogSection): string {
  const heading = section.title ? `<h3>${escapeXml(section.title)}</h3>` : '';
  const body = section.blocks.map(renderBlockHtml).join('\n');
  return `${heading}${heading ? '\n' : ''}${body}`;
}

function buildSummaryText(release: ChangelogRelease, locale: 'en' | 'zh'): string {
  const parts: string[] = [];
  if (locale === 'zh') {
    if (release.counts.added > 0) parts.push(`新增 ${release.counts.added} 项`);
    if (release.counts.improved > 0) parts.push(`优化 ${release.counts.improved} 项`);
    if (release.counts.fixed > 0) parts.push(`修复 ${release.counts.fixed} 项`);
    if (release.counts.breaking > 0) parts.push(`重要变更 ${release.counts.breaking} 项`);
  } else {
    if (release.counts.added > 0) parts.push(`${release.counts.added} added`);
    if (release.counts.improved > 0) parts.push(`${release.counts.improved} improved`);
    if (release.counts.fixed > 0) parts.push(`${release.counts.fixed} fixed`);
    if (release.counts.breaking > 0) parts.push(`${release.counts.breaking} breaking`);
  }

  const highlights: string[] = [];
  for (const sec of release.sections) {
    for (const block of sec.blocks) {
      if (block.type === 'list') {
        for (const item of block.items) {
          const text = htmlToPlainText(item.html);
          if (text) highlights.push(text);
          if (highlights.length >= 2) break;
        }
      } else if (block.type === 'paragraph' || block.type === 'notice') {
        const text = htmlToPlainText(block.html);
        if (text) highlights.push(text);
      }
      if (highlights.length >= 2) break;
    }
    if (highlights.length >= 2) break;
  }

  const prefix = parts.length > 0 ? `${parts.join(locale === 'zh' ? '，' : ', ')}. ` : '';
  const body = highlights.join(' ');
  const combined = `${prefix}${body}`.trim();
  if (!combined) {
    return locale === 'zh'
      ? `Ophel Atlas v${release.version} 版本更新日志。`
      : `Ophel Atlas v${release.version} release notes.`;
  }
  return combined.length > 320 ? `${combined.slice(0, 317).trimEnd()}...` : combined;
}

function toRfc2822Date(isoDate?: string): string | null {
  if (!isoDate) return null;
  const parsed = new Date(`${isoDate}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toUTCString();
}

export function buildChangelogRssXml(locale: 'en' | 'zh'): string {
  const isZh = locale === 'zh';
  const releases = getChangelogReleases(locale).slice(0, RSS_MAX_ITEMS);
  const feedUrl = `${SITE_ORIGIN}${isZh ? '/zh/rss.xml' : '/rss.xml'}`;
  const channelLink = `${SITE_ORIGIN}${isZh ? '/zh/changelog/' : '/changelog/'}`;
  const channelTitle = isZh ? 'Ophel Atlas 更新日志' : 'Ophel Atlas Changelog';
  const channelDesc = isZh
    ? 'Ophel Atlas 版本发布记录：新增功能、体验优化、AI 平台适配更新与问题修复。'
    : 'Ophel Atlas release notes: new features, UX improvements, AI platform updates, and bug fixes.';
  const latestPubDate =
    releases.map((r) => toRfc2822Date(r.date)).find((d): d is string => Boolean(d)) ??
    new Date().toUTCString();

  const itemsXml = releases.map((release) => {
    const itemLink = `${channelLink}#${release.id}`;
    const itemTitle = `Ophel v${release.version}`;
    const pubDate = toRfc2822Date(release.date);
    const summary = buildSummaryText(release, locale);
    const sectionsHtml = release.sections.map(renderSectionHtml).join('\n');
    const footerLinkLabel = isZh ? '在 GitHub 查看完整 Release' : 'View full release on GitHub';
    const contentHtml = `${sectionsHtml}\n<p><a href="${escapeXml(release.releaseUrl)}">${escapeXml(footerLinkLabel)}</a></p>`;

    return [
      '    <item>',
      `      <title>${escapeXml(itemTitle)}</title>`,
      `      <link>${escapeXml(itemLink)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(itemLink)}</guid>`,
      ...(pubDate ? [`      <pubDate>${escapeXml(pubDate)}</pubDate>`] : []),
      `      <description>${escapeXml(summary)}</description>`,
      `      <content:encoded>${wrapCdata(contentHtml)}</content:encoded>`,
      '    </item>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">',
    '  <channel>',
    `    <title>${escapeXml(channelTitle)}</title>`,
    `    <link>${escapeXml(channelLink)}</link>`,
    `    <description>${escapeXml(channelDesc)}</description>`,
    `    <language>${isZh ? 'zh-CN' : 'en'}</language>`,
    `    <lastBuildDate>${escapeXml(latestPubDate)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    '    <image>',
    `      <url>${SITE_ORIGIN}/icon-192.png</url>`,
    `      <title>${escapeXml(channelTitle)}</title>`,
    `      <link>${escapeXml(channelLink)}</link>`,
    '    </image>',
    ...itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}
