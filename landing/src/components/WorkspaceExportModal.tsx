import React, { useState } from 'react';
import {
  ChevronDownIcon,
  ClearIcon,
  CopyIcon,
  CopyOutlineIcon,
  ExportIcon,
  HTMLFileIcon,
  ImageFileIcon,
  JSONFileIcon,
  MarkdownIcon,
  SegmentedExportIcon,
  SettingsIcon,
  SparkleIcon,
  TXTFileIcon,
} from './OphelPanelIcons';

export type ExportModalMode = 'dialog' | 'image';

interface WorkspaceExportModalProps {
  mode: ExportModalMode;
  locale: 'en' | 'zh';
  onModeChange: (mode: ExportModalMode) => void;
  onClose: () => void;
  onComplete: (message: string) => void;
}

type ExportFormat = 'md' | 'html' | 'json' | 'txt';
type ImageLayout = 'single' | 'split';
type ImageFormat = 'png' | 'jpg';
type ImageTheme = 'follow' | 'light' | 'dark';
type ImageScale = 1 | 2;
type ImageAppearance = 'paper' | 'card' | 'shadow';
type WatermarkPlacement = 'footer' | 'tile';
type PreviewZoom = 'fit' | '75' | '100';

/** Authentic Ophel pill toggle switch */
function ExportSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-[20px] w-[36px] shrink-0 cursor-pointer items-center rounded-full transition-colors"
      style={{
        backgroundColor: checked ? 'var(--gh-primary)' : 'var(--gh-slider-dot-bg)',
      }}
    >
      <span
        className="block h-[16px] w-[16px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.22)] transition-transform"
        style={{
          transform: checked ? 'translateX(18px)' : 'translateX(2px)',
        }}
      />
    </button>
  );
}

export function WorkspaceExportModal({
  mode,
  locale,
  onModeChange,
  onClose,
  onComplete,
}: WorkspaceExportModalProps) {
  // Level 1: Export Dialog state
  const [format, setFormat] = useState<ExportFormat>('md');
  const [includeThoughts, setIncludeThoughts] = useState<boolean>(true);
  const [showIndex, setShowIndex] = useState<boolean>(false);
  const [divider, setDivider] = useState<string>('---');
  const [packageZip, setPackageZip] = useState<boolean>(false);
  const [cleanStyle, setCleanStyle] = useState<boolean>(false);

  // Level 2: Image Export Studio state
  const [layout, setLayout] = useState<ImageLayout>('single');
  const [imgFormat, setImgFormat] = useState<ImageFormat>('png');
  const [imgTheme, setImgTheme] = useState<ImageTheme>('light');
  const [scale, setScale] = useState<ImageScale>(2);
  const [appearance, setAppearance] = useState<ImageAppearance>('paper');
  const [watermarkOn, setWatermarkOn] = useState<boolean>(true);
  const [watermarkText, setWatermarkText] = useState<string>('Ophel Atlas');
  const [watermarkPlacement, setWatermarkPlacement] = useState<WatermarkPlacement>('tile');
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(12);
  const [zoom, setZoom] = useState<PreviewZoom>('fit');

  const isZh = locale === 'zh';
  const copy = isZh
    ? {
        dialogTitle: '导出对话',
        exportFormat: '导出格式',
        shareImage: '分享图片',
        quickCopy: '快捷复制',
        copyMarkdown: '复制 Markdown',
        copyOutline: '复制大纲',
        exportOptions: '导出选项',
        includeThoughts: '导出包含思考过程',
        showIndex: '导出时为消息编号',
        markdownDivider: 'Markdown 分割线',
        packageZip: '打包为 ZIP 压缩包 (含附件)',
        cleanStyle: '使用简洁样式（去除装饰 emoji）',
        segmentedExport: '分段导出...',
        cancel: '取消',
        exportBtn: '导出',
        imageTitle: '导出为图片',
        docTitle: '全球多活与多租户隔离架构设计',
        backToFormats: '返回格式',
        layoutLabel: '输出方式',
        layoutSingle: '单张长图',
        layoutSplit: '自动分图',
        formatLabel: '图片格式',
        themeLabel: '图片主题',
        themeFollow: '跟随主题',
        themeLight: '浅色',
        themeDark: '深色',
        qualityLabel: '清晰度',
        quality1x: '标准 · 1×',
        quality2x: '高清 · 2×',
        appearanceLabel: '外观',
        appearancePaper: '纸面',
        appearanceCard: '卡片',
        appearanceShadow: '阴影',
        watermarkLabel: '水印',
        watermarkTextLabel: '水印文案',
        watermarkPlaceholder: '输入文案以显示水印',
        watermarkPosLabel: '水印位置',
        watermarkFooter: '底部署名',
        watermarkTile: '全图平铺',
        watermarkOpacityLabel: '不透明度',
        zoomFit: '适应宽度',
        readySingle: '已生成 1 张图片。',
        readySplit: '已生成 2 张图片。',
        close: '关闭',
        copyImage: '复制图片',
        downloadImage: '下载图片',
        downloadAll: '全部下载 (ZIP)',
        userBadge: '用户',
        userPrompt:
          '从 0 到 1 设计全球多活、多租户实时知识引擎架构，要求 RPO = 0 且支持大客户独立分片。',
        replyTitle: '多租户数据隔离方案',
        replySummary:
          '采用「逻辑共享 + 关键客户物理隔离」的混合模型，默认租户共享集群并通过 PostgreSQL RLS 强制行级隔离，大客户经由网关路由表无缝升级独立分片。',
        replyPage2Title: '跨可用区容灾与自动降级',
        replyPage2Body:
          '基于 Raft 多数派租约心跳检测分区故障，旧主失联后自动降为只读并阻断幽灵写入，30 秒内完成热备切换。',
        poweredBy: 'Powered by Ophel Atlas',
        exportedToast: (ext: string) => `已导出当前对话 (${ext})`,
        copiedMdToast: '已复制对话 Markdown',
        copiedOutlineToast: '已复制对话大纲',
        segmentedToast: '已进入分段导出模式（可勾选指定轮次）',
        copiedImgToast: '已复制高清图片到剪贴板',
        downloadedImgToast: (ext: string) => `已下载高清分享图 (${ext})`,
      }
    : {
        dialogTitle: 'Export Chat',
        exportFormat: 'Export Format',
        shareImage: 'Share image',
        quickCopy: 'Quick Copy',
        copyMarkdown: 'Copy Markdown',
        copyOutline: 'Copy Outline',
        exportOptions: 'Export Options',
        includeThoughts: 'Include AI thought process',
        showIndex: 'Number exported messages',
        markdownDivider: 'Markdown Divider',
        packageZip: 'Package as ZIP (with attachments)',
        cleanStyle: 'Use clean style (strip decorative emoji)',
        segmentedExport: 'Export segments...',
        cancel: 'Cancel',
        exportBtn: 'Export',
        imageTitle: 'Export as image',
        docTitle: 'Multi-region & tenant isolation model',
        backToFormats: 'Formats',
        layoutLabel: 'Output layout',
        layoutSingle: 'Single long image',
        layoutSplit: 'Split automatically',
        formatLabel: 'Image format',
        themeLabel: 'Image theme',
        themeFollow: 'Follow theme',
        themeLight: 'Light',
        themeDark: 'Dark',
        qualityLabel: 'Resolution',
        quality1x: 'Standard · 1×',
        quality2x: 'High · 2×',
        appearanceLabel: 'Appearance',
        appearancePaper: 'Paper',
        appearanceCard: 'Card',
        appearanceShadow: 'Shadow',
        watermarkLabel: 'Watermark',
        watermarkTextLabel: 'Watermark text',
        watermarkPlaceholder: 'Enter text to show watermark',
        watermarkPosLabel: 'Watermark placement',
        watermarkFooter: 'Footer signature',
        watermarkTile: 'Tile across image',
        watermarkOpacityLabel: 'Opacity',
        zoomFit: 'Fit width',
        readySingle: '1 image ready.',
        readySplit: 'Images ready: 2.',
        close: 'Close',
        copyImage: 'Copy image',
        downloadImage: 'Download image',
        downloadAll: 'Download all (ZIP)',
        userBadge: 'User',
        userPrompt:
          'Design a global multi-region, multi-tenant knowledge engine with RPO = 0 and seamless shard promotion.',
        replyTitle: 'Multi-Tenant Isolation Model',
        replySummary:
          'A hybrid logical-plus-dedicated topology: standard tenants share compute with mandatory PostgreSQL RLS, while regulated accounts graduate to isolated shards transparently.',
        replyPage2Title: 'Cross-AZ Failover & Recovery',
        replyPage2Body:
          'Raft quorum leases detect zone partitions automatically, fencing stale primaries to read-only and promoting a warm standby in under 30 seconds.',
        poweredBy: 'Powered by Ophel Atlas',
        exportedToast: (ext: string) => `Exported chat as ${ext}`,
        copiedMdToast: 'Copied chat as Markdown',
        copiedOutlineToast: 'Copied chat outline',
        segmentedToast: 'Segmented export ready (pick turns to export)',
        copiedImgToast: 'Copied HD image to clipboard',
        downloadedImgToast: (ext: string) => `Downloaded share image (${ext})`,
      };

  const formatOptions: Array<{
    id: ExportFormat;
    name: string;
    ext: string;
    Icon: React.FC<{ size?: number; color?: string }>;
  }> = [
    { id: 'md', name: 'Markdown', ext: '.md', Icon: MarkdownIcon },
    { id: 'html', name: 'HTML', ext: '.html', Icon: HTMLFileIcon },
    { id: 'json', name: 'JSON', ext: '.json', Icon: JSONFileIcon },
    { id: 'txt', name: 'TXT', ext: '.txt', Icon: TXTFileIcon },
  ];

  // Computed preview metrics
  const pxWidth = scale === 2 ? 1600 : 800;
  const pxHeight = layout === 'split' ? (scale === 2 ? 1420 : 710) : scale === 2 ? 2640 : 1320;
  const sizeMb =
    imgFormat === 'png'
      ? scale === 2
        ? layout === 'split'
          ? '1.4 MB'
          : '1.8 MB'
        : '680 KB'
      : scale === 2
        ? '520 KB'
        : '240 KB';

  const isPreviewDark = imgTheme === 'dark';
  const isPreviewAuto = imgTheme === 'follow';
  const previewCardBg = isPreviewDark
    ? appearance === 'paper'
      ? '#14171f'
      : '#181b22'
    : appearance === 'paper'
      ? '#faf9f6'
      : '#ffffff';
  const previewFrameBg =
    appearance === 'paper'
      ? 'transparent'
      : isPreviewDark
        ? '#0b0d12'
        : appearance === 'card'
          ? '#eef1f5'
          : '#e9edf3';
  const previewInk = isPreviewDark ? '#e5e7eb' : '#1f2937';
  const previewMuted = isPreviewDark ? '#9ca3af' : '#6b7280';
  const previewBorder = isPreviewDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.09)';
  const previewBubbleBg = isPreviewDark ? 'rgba(66,133,244,0.16)' : '#eef4ff';
  const previewCodeBg = isPreviewDark ? '#0f1117' : '#f3f4f6';
  const watermarkColor = isPreviewDark ? '#ffffff' : '#0f172a';
  const previewWidthClass =
    zoom === 'fit' ? 'w-full max-w-[540px]' : zoom === '75' ? 'w-[410px]' : 'w-[590px]';

  const renderPreviewCard = (pageIndex: 1 | 2) => (
    <div
      className={`${previewWidthClass} shrink-0 rounded-[12px] transition-all`}
      style={{
        backgroundColor: isPreviewAuto && appearance === 'paper' ? undefined : previewFrameBg,
        padding: appearance === 'paper' ? '0px' : appearance === 'card' ? '14px' : '20px',
      }}
    >
      <div
        className="relative overflow-hidden rounded-[10px] p-5 transition-all"
        style={{
          backgroundColor: isPreviewAuto ? 'var(--gh-bg)' : previewCardBg,
          color: isPreviewAuto ? 'var(--gh-text)' : previewInk,
          border:
            appearance === 'paper'
              ? `1px solid ${isPreviewAuto ? 'var(--gh-border)' : previewBorder}`
              : `1px solid ${isPreviewAuto ? 'var(--gh-border)' : previewBorder}`,
          boxShadow:
            appearance === 'shadow'
              ? isPreviewDark
                ? '0 16px 36px -8px rgba(0, 0, 0, 0.65)'
                : '0 16px 36px -10px rgba(15, 23, 42, 0.22)'
              : appearance === 'paper'
                ? '0 10px 26px -12px rgba(15, 23, 42, 0.16)'
                : '0 2px 8px rgba(15, 23, 42, 0.06)',
        }}
      >
        {/* Live Tiled Watermark Overlay */}
        {watermarkOn && watermarkPlacement === 'tile' && watermarkText.trim() && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 z-10 grid grid-cols-3 gap-x-10 gap-y-12 select-none"
            style={{
              transform: 'rotate(-20deg)',
              opacity: watermarkOpacity / 100,
              color: isPreviewAuto ? 'var(--gh-text)' : watermarkColor,
            }}
          >
            {Array.from({ length: 12 }).map((_, idx) => (
              <span
                key={idx}
                className="truncate text-center text-[15px] font-semibold tracking-[0.04em]"
              >
                {watermarkText}
              </span>
            ))}
          </div>
        )}

        <div className="relative z-0 space-y-3.5">
          {pageIndex === 1 ? (
            <>
              {/* Document Header */}
              <div
                className="border-b pb-3"
                style={{ borderColor: isPreviewAuto ? 'var(--gh-border)' : previewBorder }}
              >
                <div
                  className="m-0 text-[16px] font-bold leading-snug tracking-[-0.015em]"
                  style={{ color: isPreviewAuto ? 'var(--gh-text)' : previewInk }}
                >
                  {copy.docTitle}
                </div>
                <div
                  className="mt-1.5 flex items-center gap-2 text-[11px]"
                  style={{ color: isPreviewAuto ? 'var(--gh-text-secondary)' : previewMuted }}
                >
                  <span className="font-mono">2026/11/30 12:01</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className="rounded px-1.5 py-0.5 font-medium"
                    style={{
                      backgroundColor: isPreviewAuto ? 'var(--gh-bg-tertiary)' : previewCodeBg,
                    }}
                  >
                    DeepSeek
                  </span>
                </div>
              </div>

              {/* User Prompt Bubble */}
              <div className="flex justify-end">
                <div
                  className="max-w-[84%] rounded-[10px] px-3 py-2 text-[12px] leading-relaxed"
                  style={{
                    backgroundColor: isPreviewAuto ? 'var(--gh-user-query-bg)' : previewBubbleBg,
                  }}
                >
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold [color:var(--gh-primary-text)]">
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white [background:var(--gh-primary)]">
                      U
                    </span>
                    <span>
                      {showIndex ? '1. ' : ''}
                      {copy.userBadge}
                    </span>
                  </div>
                  <p className="m-0">{copy.userPrompt}</p>
                </div>
              </div>

              {/* AI Reply */}
              <div className="space-y-2.5 text-[12px] leading-[1.6]">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold">
                  <SparkleIcon size={13} />
                  <span>
                    {showIndex ? '2. ' : ''}
                    DeepSeek
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[13.5px] font-bold">
                  {!cleanStyle && <span aria-hidden="true">🔐</span>}
                  <span>{copy.replyTitle}</span>
                </div>
                <p
                  className="m-0"
                  style={{ color: isPreviewAuto ? 'var(--gh-text-secondary)' : previewMuted }}
                >
                  {copy.replySummary}
                </p>
                <pre
                  className="m-0 overflow-x-auto rounded-[8px] px-3 py-2 font-mono text-[11px] leading-relaxed"
                  style={{
                    backgroundColor: isPreviewAuto ? 'var(--gh-code-bg)' : previewCodeBg,
                    border: `1px solid ${isPreviewAuto ? 'var(--gh-border)' : previewBorder}`,
                  }}
                >
                  <code>{`CREATE POLICY tenant_isolation ON conversations\n  USING (tenant_id = current_setting('app.tenant_id')::uuid);`}</code>
                </pre>
              </div>
            </>
          ) : (
            /* Split Page 2 Preview */
            <div className="space-y-2.5 text-[12px] leading-[1.6]">
              <div className="flex items-center justify-between text-[11px] opacity-70">
                <span className="font-semibold">{copy.docTitle}</span>
                <span className="font-mono">2 / 2</span>
              </div>
              <div className="flex items-center gap-1.5 text-[13.5px] font-bold">
                {!cleanStyle && <span aria-hidden="true">🧭</span>}
                <span>{copy.replyPage2Title}</span>
              </div>
              <p
                className="m-0"
                style={{ color: isPreviewAuto ? 'var(--gh-text-secondary)' : previewMuted }}
              >
                {copy.replyPage2Body}
              </p>
              <pre
                className="m-0 overflow-x-auto rounded-[8px] px-3 py-2 font-mono text-[11px] leading-relaxed"
                style={{
                  backgroundColor: isPreviewAuto ? 'var(--gh-code-bg)' : previewCodeBg,
                  border: `1px solid ${isPreviewAuto ? 'var(--gh-border)' : previewBorder}`,
                }}
              >
                <code>{`ophel-ctl failover --zone ap-east-1b --verify-quorum`}</code>
              </pre>
            </div>
          )}

          {/* Brand Footer & Optional Footer Watermark */}
          <div
            className="flex items-center justify-between border-t pt-2.5 text-[11px]"
            style={{
              borderColor: isPreviewAuto ? 'var(--gh-border)' : previewBorder,
              color: isPreviewAuto ? 'var(--gh-text-tertiary)' : previewMuted,
            }}
          >
            <span className="inline-flex items-center gap-1.5 font-medium">
              <SparkleIcon size={12} />
              <span>{copy.poweredBy}</span>
            </span>
            {watermarkOn && watermarkPlacement === 'footer' && watermarkText.trim() && (
              <span
                className="font-medium"
                style={{ opacity: Math.max(0.45, watermarkOpacity / 30) }}
              >
                {watermarkText}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 p-3 backdrop-blur-[1.5px]"
    >
      {mode === 'dialog' ? (
        /* ── LEVEL 1: AUTHENTIC OPHEL EXPORT CHAT DIALOG ── */
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.dialogTitle}
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[calc(100%-8px)] w-full max-w-[448px] flex-col overflow-hidden rounded-[14px] border [border-color:var(--gh-border)] [background:var(--gh-bg)] shadow-[0_20px_56px_rgba(0,0,0,0.28)]"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between px-4 pt-3.5 pb-2.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]">
                <ExportIcon size={15} />
              </span>
              <h3 className="m-0 text-[15px] font-semibold [color:var(--gh-text)]">
                {copy.dialogTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.close}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]"
            >
              <ClearIcon size={15} />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-3 no-scrollbar">
            {/* Export Format Grid */}
            <div className="space-y-1.5">
              <div className="text-[12px] font-medium [color:var(--gh-text-secondary)]">
                {copy.exportFormat}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {formatOptions.map(({ id, name, ext, Icon }) => {
                  const active = format === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFormat(id)}
                      className={`flex h-[38px] cursor-pointer items-center justify-between rounded-[9px] border px-2.5 text-[13px] font-medium transition-colors ${
                        active
                          ? '[border-color:var(--gh-primary)] [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                          : '[border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] hover:[background:var(--gh-hover)]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon size={15} />
                        <span>{name}</span>
                      </span>
                      <span className="rounded px-1.5 py-0.5 font-mono text-[11px] [background:var(--gh-bg-tertiary)] [color:var(--gh-text-secondary)]">
                        {ext}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Full-width Share Image (.png >) entry into Level 2 Studio */}
              <button
                type="button"
                onClick={() => onModeChange('image')}
                className="flex h-[38px] w-full cursor-pointer items-center justify-between rounded-[9px] border px-2.5 text-[13px] font-medium transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] hover:[border-color:var(--gh-primary)] hover:[background:var(--gh-primary-soft)]"
              >
                <span className="inline-flex items-center gap-2">
                  <ImageFileIcon size={15} color="var(--gh-text-secondary)" />
                  <span>{copy.shareImage}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="rounded px-1.5 py-0.5 font-mono text-[11px] [background:var(--gh-bg-tertiary)] [color:var(--gh-text-secondary)]">
                    .png
                  </span>
                  <ChevronDownIcon
                    size={13}
                    color="var(--gh-text-secondary)"
                    style={{ transform: 'rotate(-90deg)' }}
                  />
                </span>
              </button>
            </div>

            {/* Quick Copy */}
            <div className="space-y-1.5">
              <div className="text-[12px] font-medium [color:var(--gh-text-secondary)]">
                {copy.quickCopy}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onComplete(copy.copiedMdToast)}
                  className="flex h-[36px] cursor-pointer items-center gap-2 rounded-[9px] border px-2.5 text-[12.5px] font-medium transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] hover:[background:var(--gh-hover)]"
                >
                  <CopyIcon size={14} color="var(--gh-text-secondary)" />
                  <span className="truncate">{copy.copyMarkdown}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onComplete(copy.copiedOutlineToast)}
                  className="flex h-[36px] cursor-pointer items-center gap-2 rounded-[9px] border px-2.5 text-[12.5px] font-medium transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] hover:[background:var(--gh-hover)]"
                >
                  <CopyOutlineIcon size={14} color="var(--gh-text-secondary)" />
                  <span className="truncate">{copy.copyOutline}</span>
                </button>
              </div>
            </div>

            {/* Export Options Card */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[12px] font-medium [color:var(--gh-text-secondary)]">
                <span>{copy.exportOptions}</span>
                <SettingsIcon size={14} />
              </div>
              <div className="rounded-[10px] border px-3 py-0.5 [border-color:var(--gh-border)] [background:var(--gh-bg)]">
                <div className="flex items-center justify-between gap-3 border-b py-2 text-[12.5px] [border-color:var(--gh-border)]">
                  <span>{copy.includeThoughts}</span>
                  <ExportSwitch
                    checked={includeThoughts}
                    onChange={setIncludeThoughts}
                    label={copy.includeThoughts}
                  />
                </div>
                <div className="flex items-center justify-between gap-3 border-b py-2 text-[12.5px] [border-color:var(--gh-border)]">
                  <span>{copy.showIndex}</span>
                  <ExportSwitch
                    checked={showIndex}
                    onChange={setShowIndex}
                    label={copy.showIndex}
                  />
                </div>
                {format === 'md' && (
                  <div className="flex items-center justify-between gap-3 border-b py-2 text-[12.5px] [border-color:var(--gh-border)]">
                    <span>{copy.markdownDivider}</span>
                    <input
                      type="text"
                      value={divider}
                      onChange={(e) => setDivider(e.target.value)}
                      aria-label={copy.markdownDivider}
                      className="h-7 w-[72px] rounded-md border px-2 text-center font-mono text-[12px] outline-none [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] focus:[border-color:var(--gh-primary)] focus:outline-none"
                    />
                  </div>
                )}
                <div className="flex items-center justify-between gap-3 border-b py-2 text-[12.5px] [border-color:var(--gh-border)]">
                  <span>{copy.packageZip}</span>
                  <ExportSwitch
                    checked={packageZip}
                    onChange={setPackageZip}
                    label={copy.packageZip}
                  />
                </div>
                <div className="flex items-center justify-between gap-3 py-2 text-[12.5px]">
                  <span>{copy.cleanStyle}</span>
                  <ExportSwitch
                    checked={cleanStyle}
                    onChange={setCleanStyle}
                    label={copy.cleanStyle}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-t px-4 py-2.5 [border-color:var(--gh-border)] [background:var(--gh-bg)]">
            <button
              type="button"
              onClick={() => onComplete(copy.segmentedToast)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[12.5px] font-medium transition-colors [border-color:var(--gh-primary-border)] [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)] hover:opacity-90"
            >
              <SegmentedExportIcon size={14} />
              <span>{copy.segmentedExport}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 cursor-pointer items-center rounded-lg border px-3 text-[12.5px] font-medium transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text)] hover:[background:var(--gh-hover)]"
              >
                {copy.cancel}
              </button>
              <button
                type="button"
                onClick={() => onComplete(copy.exportedToast(packageZip ? '.zip' : `.${format}`))}
                className="inline-flex h-8 cursor-pointer items-center rounded-lg px-3.5 text-[12.5px] font-medium transition-opacity hover:opacity-90 [background:var(--gh-primary)] [color:var(--gh-text-on-primary)]"
              >
                {copy.exportBtn}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ── LEVEL 2: AUTHENTIC OPHEL IMAGE EXPORT STUDIO ── */
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.imageTitle}
          onClick={(e) => e.stopPropagation()}
          className="flex h-[calc(100%-8px)] w-full max-w-[1040px] flex-col overflow-hidden rounded-[14px] border [border-color:var(--gh-border)] [background:var(--gh-bg)] shadow-[0_20px_56px_rgba(0,0,0,0.3)]"
        >
          {/* Studio Header */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5 [border-color:var(--gh-border)]">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]">
                <ImageFileIcon size={15} />
              </span>
              <div className="min-w-0">
                <div className="text-[14px] font-semibold leading-tight [color:var(--gh-text)]">
                  {copy.imageTitle}
                </div>
                <div className="truncate text-[11.5px] [color:var(--gh-text-secondary)]">
                  {copy.docTitle}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onModeChange('dialog')}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-[12px] font-medium transition-colors [border-color:var(--gh-border)] [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]"
              >
                <span aria-hidden="true">←</span>
                <span>{copy.backToFormats}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.close}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]"
              >
                <ClearIcon size={15} />
              </button>
            </div>
          </div>

          {/* Studio Split: Left Controls (280px) + Right Dotted Live Preview */}
          <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[280px_minmax(0,1fr)]">
            {/* Left Controls */}
            <div className="min-h-0 space-y-3 overflow-y-auto border-b p-3.5 md:border-r md:border-b-0 [border-color:var(--gh-border)] no-scrollbar">
              {/* Output Layout */}
              <div className="space-y-1">
                <div className="text-[11.5px] font-semibold [color:var(--gh-text-secondary)]">
                  {copy.layoutLabel}
                </div>
                <div className="grid grid-cols-2 gap-1 rounded-lg border p-0.5 [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                  {(
                    [
                      { id: 'single', label: copy.layoutSingle },
                      { id: 'split', label: copy.layoutSplit },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLayout(opt.id)}
                      className={`min-h-[28px] cursor-pointer rounded-md px-1.5 py-1 text-[11.5px] font-medium leading-tight transition-colors ${
                        layout === opt.id
                          ? 'border [border-color:var(--gh-primary)] [background:var(--gh-bg)] [color:var(--gh-primary-text)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                          : 'border border-transparent [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Format + Resolution side by side */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <div className="text-[11.5px] font-semibold [color:var(--gh-text-secondary)]">
                    {copy.formatLabel}
                  </div>
                  <div className="grid grid-cols-2 gap-0.5 rounded-lg border p-0.5 [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                    {(['png', 'jpg'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setImgFormat(fmt)}
                        className={`h-7 cursor-pointer rounded-md text-[11.5px] font-semibold uppercase transition-colors ${
                          imgFormat === fmt
                            ? 'border [border-color:var(--gh-primary)] [background:var(--gh-bg)] [color:var(--gh-primary-text)]'
                            : 'border border-transparent [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11.5px] font-semibold [color:var(--gh-text-secondary)]">
                    {copy.qualityLabel}
                  </div>
                  <div className="grid grid-cols-2 gap-0.5 rounded-lg border p-0.5 [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                    {([1, 2] as const).map((sc) => (
                      <button
                        key={sc}
                        type="button"
                        onClick={() => setScale(sc)}
                        className={`h-7 cursor-pointer rounded-md text-[11.5px] font-medium transition-colors ${
                          scale === sc
                            ? 'border [border-color:var(--gh-primary)] [background:var(--gh-bg)] [color:var(--gh-primary-text)]'
                            : 'border border-transparent [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
                        }`}
                      >
                        {sc === 1 ? '1×' : '2×'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Image Theme */}
              <div className="space-y-1">
                <div className="text-[11.5px] font-semibold [color:var(--gh-text-secondary)]">
                  {copy.themeLabel}
                </div>
                <div className="grid grid-cols-3 gap-0.5 rounded-lg border p-0.5 [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                  {(
                    [
                      { id: 'follow', label: copy.themeFollow },
                      { id: 'light', label: copy.themeLight },
                      { id: 'dark', label: copy.themeDark },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setImgTheme(opt.id)}
                      className={`min-h-[28px] cursor-pointer rounded-md px-1 py-1 text-[11px] font-medium leading-tight whitespace-nowrap transition-colors ${
                        imgTheme === opt.id
                          ? 'border [border-color:var(--gh-primary)] [background:var(--gh-bg)] [color:var(--gh-primary-text)]'
                          : 'border border-transparent [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Appearance */}
              <div className="space-y-1">
                <div className="text-[11.5px] font-semibold [color:var(--gh-text-secondary)]">
                  {copy.appearanceLabel}
                </div>
                <div className="grid grid-cols-3 gap-0.5 rounded-lg border p-0.5 [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                  {(
                    [
                      { id: 'paper', label: copy.appearancePaper },
                      { id: 'card', label: copy.appearanceCard },
                      { id: 'shadow', label: copy.appearanceShadow },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAppearance(opt.id)}
                      className={`h-7 cursor-pointer rounded-md text-[11.5px] font-medium transition-colors ${
                        appearance === opt.id
                          ? 'border [border-color:var(--gh-primary)] [background:var(--gh-bg)] [color:var(--gh-primary-text)]'
                          : 'border border-transparent [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Watermark Section */}
              <div className="space-y-2 border-t pt-2.5 [border-color:var(--gh-border)]">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold [color:var(--gh-text)]">
                    {copy.watermarkLabel}
                  </span>
                  <ExportSwitch
                    checked={watermarkOn}
                    onChange={setWatermarkOn}
                    label={copy.watermarkLabel}
                  />
                </div>

                {watermarkOn && (
                  <div className="space-y-2.5 rounded-[10px] border p-2.5 [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                    <div className="space-y-1">
                      <label
                        htmlFor="ophel-wm-input"
                        className="block text-[11px] font-medium [color:var(--gh-text-secondary)]"
                      >
                        {copy.watermarkTextLabel}
                      </label>
                      <input
                        id="ophel-wm-input"
                        type="text"
                        value={watermarkText}
                        onChange={(e) => setWatermarkText(e.target.value)}
                        placeholder={copy.watermarkPlaceholder}
                        className="h-7 w-full rounded-md border px-2 text-[12px] outline-none [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] focus:[border-color:var(--gh-primary)] focus:outline-none focus:ring-2 focus:ring-[#4285f4]/20"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="text-[11px] font-medium [color:var(--gh-text-secondary)]">
                        {copy.watermarkPosLabel}
                      </div>
                      <div className="grid grid-cols-2 gap-0.5 rounded-lg border p-0.5 [border-color:var(--gh-border)] [background:var(--gh-bg)]">
                        {(
                          [
                            { id: 'footer', label: copy.watermarkFooter },
                            { id: 'tile', label: copy.watermarkTile },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setWatermarkPlacement(opt.id)}
                            className={`h-6 cursor-pointer rounded-md text-[11px] font-medium transition-colors ${
                              watermarkPlacement === opt.id
                                ? 'border [border-color:var(--gh-primary)] [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                                : 'border border-transparent [color:var(--gh-text-secondary)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] [color:var(--gh-text-secondary)]">
                        <span>{copy.watermarkOpacityLabel}</span>
                        <span className="font-mono font-semibold tabular-nums [color:var(--gh-text)]">
                          {watermarkOpacity}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={30}
                        step={1}
                        value={watermarkOpacity}
                        onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                        aria-label={copy.watermarkOpacityLabel}
                        className="h-1.5 w-full cursor-pointer accent-[#4285f4]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Live Preview Pane */}
            <div className="flex min-h-0 flex-col">
              {/* Preview Top Bar */}
              <div className="flex shrink-0 items-center justify-between gap-2 border-b px-3.5 py-2 [border-color:var(--gh-border)] [background:var(--gh-bg)]">
                <div className="inline-flex items-center gap-0.5 rounded-lg border p-0.5 [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                  {(
                    [
                      { id: 'fit', label: copy.zoomFit },
                      { id: '75', label: '75%' },
                      { id: '100', label: '100%' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setZoom(opt.id)}
                      className={`h-6 cursor-pointer rounded-md px-2 text-[11.5px] font-medium transition-colors ${
                        zoom === opt.id
                          ? '[background:var(--gh-bg)] [color:var(--gh-text)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                          : '[color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <span className="font-mono text-[11.5px] tabular-nums [color:var(--gh-text-secondary)]">
                  {pxWidth} × {pxHeight} px · {sizeMb}
                </span>
              </div>

              {/* Dotted Studio Preview Stage */}
              <div
                className="flex min-h-0 flex-1 flex-col items-center gap-4 overflow-auto p-5 no-scrollbar"
                style={{
                  backgroundColor: 'var(--gh-bg-secondary)',
                  backgroundImage:
                    'radial-gradient(color-mix(in srgb, var(--gh-text) 10%, transparent) 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              >
                {renderPreviewCard(1)}
                {layout === 'split' && renderPreviewCard(2)}
              </div>
            </div>
          </div>

          {/* Studio Footer */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-t px-4 py-2.5 [border-color:var(--gh-border)] [background:var(--gh-bg)]">
            <span className="text-[12px] [color:var(--gh-text-secondary)]">
              {layout === 'split' ? copy.readySplit : copy.readySingle}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 cursor-pointer items-center rounded-lg border px-3 text-[12.5px] font-medium transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] hover:[background:var(--gh-hover)]"
              >
                {copy.close}
              </button>
              <button
                type="button"
                disabled={imgFormat !== 'png' || layout === 'split'}
                onClick={() => onComplete(copy.copiedImgToast)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] hover:[background:var(--gh-hover)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <CopyIcon size={14} />
                <span>{copy.copyImage}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onComplete(
                    copy.downloadedImgToast(layout === 'split' ? 'ZIP' : imgFormat.toUpperCase()),
                  )
                }
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-[12.5px] font-medium transition-opacity hover:opacity-90 [background:var(--gh-primary)] [color:var(--gh-text-on-primary)]"
              >
                <ExportIcon size={14} color="#ffffff" />
                <span>{layout === 'split' ? copy.downloadAll : copy.downloadImage}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
