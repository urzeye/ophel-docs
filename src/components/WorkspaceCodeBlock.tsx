import React from 'react';
import { CheckIcon, CopyIcon } from './OphelPanelIcons';

interface WorkspaceCodeBlockProps {
  code: string;
  lang: string;
  copied: boolean;
  interactive: boolean;
  copyLabel: string;
  copiedLabel: string;
  onCopy: () => void;
}

type TokenKind = 'plain' | 'kw' | 'key' | 'str' | 'num' | 'fn' | 'comment' | 'ok';

interface Token {
  kind: TokenKind;
  text: string;
}

const TOKEN_COLORS: Record<TokenKind, string | undefined> = {
  plain: undefined,
  kw: 'var(--syn-kw)',
  key: 'var(--syn-key)',
  str: 'var(--syn-str)',
  num: 'var(--syn-num)',
  fn: 'var(--syn-fn)',
  comment: 'var(--syn-comment)',
  ok: 'var(--syn-ok)',
};

const KEYWORDS_TS = new Set([
  'export',
  'const',
  'let',
  'await',
  'async',
  'return',
  'if',
  'else',
  'throw',
  'new',
  'function',
  'true',
  'false',
]);

const KEYWORDS_SQL = new Set([
  'CREATE',
  'POLICY',
  'ON',
  'USING',
  'SELECT',
  'FROM',
  'WHERE',
  'AND',
  'OR',
]);

function tokenizeLine(line: string, lang: string): Token[] {
  const tokens: Token[] = [];

  if (lang === 'yaml') {
    const match = line.match(/^(\s*)([a-zA-Z0-9_-]+)(:)(.*)$/);
    if (match) {
      const [, indent, key, colon, rest] = match;
      if (indent) tokens.push({ kind: 'plain', text: indent });
      tokens.push({ kind: 'key', text: key });
      tokens.push({ kind: 'plain', text: colon });
      if (rest) tokens.push(...tokenizeYamlValue(rest));
      return tokens;
    }
    return [{ kind: 'plain', text: line }];
  }

  if (lang === 'json') {
    const regex = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|\b\d+(?:\.\d+)?\b/g;
    let lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(line)) !== null) {
      if (m.index > lastIndex) {
        tokens.push({ kind: 'plain', text: line.slice(lastIndex, m.index) });
      }
      if (m[1]) {
        tokens.push({ kind: m[2] ? 'key' : 'str', text: m[1] });
        if (m[2]) tokens.push({ kind: 'plain', text: m[2] });
      } else if (m[3]) {
        tokens.push({ kind: 'kw', text: m[3] });
      } else {
        tokens.push({ kind: 'num', text: m[0] });
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < line.length) tokens.push({ kind: 'plain', text: line.slice(lastIndex) });
    return tokens;
  }

  if (lang === 'sql') {
    const regex = /('(?:[^'\\]|\\.)*')|(::\w+)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(line)) !== null) {
      if (m.index > lastIndex) {
        tokens.push({ kind: 'plain', text: line.slice(lastIndex, m.index) });
      }
      if (m[1]) {
        tokens.push({ kind: 'str', text: m[1] });
      } else if (m[2]) {
        tokens.push({ kind: 'num', text: m[2] });
      } else if (m[3]) {
        const word = m[3];
        if (KEYWORDS_SQL.has(word)) {
          tokens.push({ kind: 'kw', text: word });
        } else if (line[regex.lastIndex] === '(') {
          tokens.push({ kind: 'fn', text: word });
        } else {
          tokens.push({ kind: 'key', text: word });
        }
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < line.length) tokens.push({ kind: 'plain', text: line.slice(lastIndex) });
    return tokens;
  }

  if (lang === 'bash') {
    const regex = /(--[a-zA-Z0-9-]+=?)|(\b(?:true|false)\b)|(\b(?:ophel-ctl|failover)\b)/g;
    let lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(line)) !== null) {
      if (m.index > lastIndex) {
        tokens.push({ kind: 'plain', text: line.slice(lastIndex, m.index) });
      }
      if (m[1]) {
        tokens.push({ kind: 'key', text: m[1] });
      } else if (m[2]) {
        tokens.push({ kind: 'num', text: m[2] });
      } else if (m[3]) {
        tokens.push({ kind: 'kw', text: m[3] });
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < line.length) tokens.push({ kind: 'plain', text: line.slice(lastIndex) });
    return tokens;
  }

  if (lang === 'txt') {
    const regex =
      /(\[(?:PASS|SLO)\])|(https?:\/\/\S+)|(-[a-zA-Z0-9]+)|(\b\d+(?:\.\d+)?(?:ms|s|m)?\b)|(\b(?:wrk2|p99|rep_lag|rls_mismatch|Latency|Errors|Failover|RTO)\b)/g;
    let lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(line)) !== null) {
      if (m.index > lastIndex) {
        tokens.push({ kind: 'plain', text: line.slice(lastIndex, m.index) });
      }
      if (m[1]) {
        tokens.push({ kind: 'ok', text: m[1] });
      } else if (m[2]) {
        tokens.push({ kind: 'str', text: m[2] });
      } else if (m[3]) {
        tokens.push({ kind: 'key', text: m[3] });
      } else if (m[4]) {
        tokens.push({ kind: 'num', text: m[4] });
      } else if (m[5]) {
        tokens.push({ kind: 'kw', text: m[5] });
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < line.length) tokens.push({ kind: 'plain', text: line.slice(lastIndex) });
    return tokens;
  }

  // Default: TypeScript / JavaScript
  const regex =
    /(\/\/.*$)|(`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][A-Za-z0-9_$]*\b)(\s*[:(])?/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(line)) !== null) {
    if (m.index > lastIndex) {
      tokens.push({ kind: 'plain', text: line.slice(lastIndex, m.index) });
    }
    if (m[1]) {
      tokens.push({ kind: 'comment', text: m[1] });
    } else if (m[2]) {
      tokens.push({ kind: 'str', text: m[2] });
    } else if (m[3]) {
      tokens.push({ kind: 'num', text: m[3] });
    } else if (m[4]) {
      const word = m[4];
      const suffix = m[5] ?? '';
      if (KEYWORDS_TS.has(word)) {
        tokens.push({ kind: 'kw', text: word });
      } else if (suffix.trim() === '(') {
        tokens.push({ kind: 'fn', text: word });
      } else if (suffix.trim() === ':') {
        tokens.push({ kind: 'key', text: word });
      } else if (/^[A-Z]/.test(word)) {
        tokens.push({ kind: 'fn', text: word });
      } else {
        tokens.push({ kind: 'plain', text: word });
      }
      if (suffix) tokens.push({ kind: 'plain', text: suffix });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < line.length) tokens.push({ kind: 'plain', text: line.slice(lastIndex) });
  return tokens;
}

function tokenizeYamlValue(rest: string): Token[] {
  const tokens: Token[] = [];
  const regex =
    /(\b(?:true|false)\b)|(\b\d+(?:\.\d+)?(?:ms|s)?\b)|([a-zA-Z0-9_-]+(?=\s*:))|([a-zA-Z0-9_-]+-[a-zA-Z0-9-]+)/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(rest)) !== null) {
    if (m.index > lastIndex) {
      tokens.push({ kind: 'plain', text: rest.slice(lastIndex, m.index) });
    }
    if (m[1]) {
      tokens.push({ kind: 'kw', text: m[1] });
    } else if (m[2]) {
      tokens.push({ kind: 'num', text: m[2] });
    } else if (m[3]) {
      tokens.push({ kind: 'key', text: m[3] });
    } else if (m[4]) {
      tokens.push({ kind: 'str', text: m[4] });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < rest.length) tokens.push({ kind: 'plain', text: rest.slice(lastIndex) });
  return tokens;
}

export function WorkspaceCodeBlock({
  code,
  lang,
  copied,
  interactive,
  copyLabel,
  copiedLabel,
  onCopy,
}: WorkspaceCodeBlockProps) {
  const lines = code.split('\n');
  const isPassOutput = lang === 'txt' && (code.includes('[PASS]') || code.includes('[SLO]'));

  return (
    <div
      className="overflow-hidden rounded-[10px] border [border-color:var(--gh-border)]"
      style={{ background: isPassOutput ? 'var(--syn-ok-bg)' : 'var(--gh-code-bg)' }}
    >
      <div className="flex items-center justify-between border-b px-3 py-1 font-mono text-[11px] [border-color:var(--gh-border)] [background:var(--gh-code-header)] [color:var(--gh-text-secondary)]">
        <span className="font-medium tracking-[0.01em]">{lang}</span>
        {interactive ? (
          <button
            type="button"
            onClick={onCopy}
            title={copied ? copiedLabel : copyLabel}
            aria-label={copied ? copiedLabel : copyLabel}
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]"
          >
            {copied ? <CheckIcon size={13} color="var(--gh-secondary)" /> : <CopyIcon size={13} />}
          </button>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 items-center justify-center [color:var(--gh-text-secondary)]"
          >
            <CopyIcon size={13} />
          </span>
        )}
      </div>

      <pre className="m-0 overflow-x-auto py-2.5 pr-3.5 pl-0 font-mono text-[12px] leading-[1.6] [color:var(--gh-text)]">
        <code>
          {lines.map((line, lineIdx) => {
            const tokens = tokenizeLine(line, lang);
            return (
              <span key={lineIdx} className="flex">
                <span
                  aria-hidden="true"
                  className="w-8 shrink-0 pr-3 text-right select-none tabular-nums opacity-45 [color:var(--gh-text-tertiary)]"
                >
                  {lineIdx + 1}
                </span>
                <span className="min-w-0 flex-1 whitespace-pre">
                  {tokens.map((tok, tokIdx) => (
                    <span
                      key={tokIdx}
                      style={
                        tok.kind === 'ok'
                          ? { color: TOKEN_COLORS.ok, fontWeight: 600 }
                          : TOKEN_COLORS[tok.kind]
                            ? { color: TOKEN_COLORS[tok.kind] }
                            : undefined
                      }
                    >
                      {tok.text}
                    </span>
                  ))}
                  {lineIdx < lines.length - 1 ? '\n' : ''}
                </span>
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
