export interface ShortcutProps {
  combo: string;
  mac?: string;
  sameOnMac?: boolean;
}

export interface ShortcutLegendProps {
  lang?: 'en' | 'zh';
}

const KEY_LABELS: Record<string, { win: string; mac: string }> = {
  arrowup: { win: 'Up', mac: '↑' },
  arrowdown: { win: 'Down', mac: '↓' },
  arrowleft: { win: 'Left', mac: '←' },
  arrowright: { win: 'Right', mac: '→' },
  up: { win: 'Up', mac: '↑' },
  down: { win: 'Down', mac: '↓' },
  left: { win: 'Left', mac: '←' },
  right: { win: 'Right', mac: '→' },
  esc: { win: 'Esc', mac: 'Esc' },
  escape: { win: 'Esc', mac: 'Esc' },
  enter: { win: 'Enter', mac: 'Enter' },
  shift: { win: 'Shift', mac: '⇧' },
  backslash: { win: '\\', mac: '\\' },
};

const MODIFIER_LABELS: Record<string, { win: string; mac: string }> = {
  ctrl: { win: 'Ctrl', mac: '⌘' },
  control: { win: 'Ctrl', mac: '⌘' },
  cmd: { win: 'Ctrl', mac: '⌘' },
  command: { win: 'Ctrl', mac: '⌘' },
  alt: { win: 'Alt', mac: '⌥' },
  option: { win: 'Alt', mac: '⌥' },
  shift: { win: 'Shift', mac: '⇧' },
};

function normalizeToken(token: string): string {
  return String(token || '').trim();
}

function formatKey(token: string, platform: 'win' | 'mac'): string {
  const normalized = normalizeToken(token);
  const key = normalized.toLowerCase();
  const mapped = KEY_LABELS[key];
  if (mapped) return mapped[platform];
  if (normalized.length === 1) return normalized.toUpperCase();
  return normalized;
}

function formatCombo(value: string, platform: 'win' | 'mac'): string {
  return String(value || '')
    .split('+')
    .map(normalizeToken)
    .filter(Boolean)
    .map((token) => {
      const mapped = MODIFIER_LABELS[token.toLowerCase()];
      return mapped ? mapped[platform] : formatKey(token, platform);
    })
    .join(platform === 'mac' ? '' : '+');
}

export function Shortcut({ combo, mac, sameOnMac = false }: ShortcutProps) {
  const windowsLabel = formatCombo(combo, 'win');
  const macLabel = sameOnMac ? windowsLabel : mac || formatCombo(combo, 'mac');
  const title =
    windowsLabel === macLabel ? windowsLabel : `Windows/Linux: ${windowsLabel}; Mac: ${macLabel}`;

  return (
    <span className="ophel-shortcut" title={title}>
      <kbd>{windowsLabel}</kbd>
      {windowsLabel !== macLabel && (
        <>
          <span className="ophel-shortcut-separator"> / </span>
          <kbd>{macLabel}</kbd>
        </>
      )}
    </span>
  );
}

export function ShortcutLegend({ lang = 'en' }: ShortcutLegendProps) {
  const isZh = lang === 'zh';
  const heading = isZh ? '跨平台按键说明' : 'Cross-platform key mapping';

  return (
    <aside className="docs-callout docs-callout--info" role="note" aria-label={heading}>
      <div className="docs-callout-header">
        <span className="docs-callout-icon" aria-hidden="true">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
        </span>
        <span className="docs-callout-title">{heading}</span>
      </div>
      <div className="docs-callout-body">
        {isZh ? (
          <p>
            文档中的快捷键会同时显示 Windows/Linux 与 Mac 写法：
            <kbd>Ctrl</kbd> 对应 <kbd>Command</kbd>，<kbd>Alt</kbd> 对应 <kbd>Option</kbd>
            。唯一例外是提示词发送，<kbd>Ctrl+Enter</kbd> 在 Mac 上也使用 <kbd>Ctrl+Enter</kbd>。
          </p>
        ) : (
          <p>
            Shortcuts show both Windows/Linux and Mac keys: <kbd>Ctrl</kbd> maps to{' '}
            <kbd>Command</kbd>, and <kbd>Alt</kbd> maps to <kbd>Option</kbd>. Prompt submit is the
            only exception: <kbd>Ctrl+Enter</kbd> remains <kbd>Ctrl+Enter</kbd> on Mac.
          </p>
        )}
      </div>
    </aside>
  );
}
