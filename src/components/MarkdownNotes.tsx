import { useState } from 'react';
import { Copy, Check, Eye, Pencil } from 'lucide-react';
import { t } from '../core/i18n';
import type { Locale } from '../core/types';

interface MarkdownNotesProps {
  locale: Locale;
  value: string;
  placeholder: string;
  onChange: (next: string) => void;
}

type Block =
  | { type: 'code'; lang: string; content: string }
  | { type: 'checkbox'; lineIndex: number; checked: boolean; text: string }
  | { type: 'heading'; text: string }
  | { type: 'bullet'; text: string }
  | { type: 'line'; text: string };

function parseNoteBlocks(raw: string): Block[] {
  const lines = raw.split('\n');
  const blocks: Block[] = [];
  let inCode = false;
  let codeLang = '';
  let codeBuf: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trimStart().startsWith('```')) {
      if (!inCode) {
        inCode = true;
        codeLang = line.trimStart().slice(3).trim();
        codeBuf = [];
      } else {
        blocks.push({ type: 'code', lang: codeLang, content: codeBuf.join('\n') });
        inCode = false;
        codeLang = '';
      }
      continue;
    }

    if (inCode) {
      codeBuf.push(line);
      continue;
    }

    const cbMatch = line.match(/^\s*-\s+\[([ xX])\]\s+(.*)$/);
    if (cbMatch) {
      blocks.push({
        type: 'checkbox',
        lineIndex: i,
        checked: cbMatch[1].toLowerCase() === 'x',
        text: cbMatch[2],
      });
      continue;
    }

    if (line.startsWith('#')) {
      blocks.push({ type: 'heading', text: line.replace(/^#+\s*/, '') });
      continue;
    }

    const bulletMatch = line.match(/^\s*[-*]\s+(.*)$/);
    if (bulletMatch) {
      blocks.push({ type: 'bullet', text: bulletMatch[1] });
      continue;
    }

    blocks.push({ type: 'line', text: line });
  }

  if (inCode && codeBuf.length > 0) {
    blocks.push({ type: 'code', lang: codeLang, content: codeBuf.join('\n') });
  }
  return blocks;
}

function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') && part.length >= 2 ? (
      <code
        key={idx}
        className="rounded surface-card border border-subtle-token px-1 py-0.5 font-mono text-[11px] accent-text"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

export function MarkdownNotes({ locale, value, placeholder, onChange }: MarkdownNotesProps) {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  function toggleCheckbox(lineIndex: number) {
    const lines = value.split('\n');
    const line = lines[lineIndex];
    if (!line) return;
    lines[lineIndex] = line.replace(/^(\s*-\s+\[)([ xX])(\]\s+)/, (_, pre, mark, post) =>
      `${pre}${mark.toLowerCase() === 'x' ? ' ' : 'x'}${post}`,
    );
    onChange(lines.join('\n'));
  }

  async function copyCode(content: string, idx: number) {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Ignore clipboard failure in restricted contexts
    }
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx((c) => (c === idx ? null : c)), 1500);
  }

  const blocks = parseNoteBlocks(value);

  return (
    <div className="mt-3">
      <div className="mb-2 flex items-center gap-1">
        <button
          type="button"
          onClick={() => setMode('edit')}
          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
            mode === 'edit' ? 'border accent-bg-soft' : 'text-secondary-token hover-surface border border-transparent'
          }`}
        >
          <Pencil className="h-3 w-3" aria-hidden="true" />
          {t(locale, 'notesEdit')}
        </button>
        <button
          type="button"
          onClick={() => setMode('preview')}
          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
            mode === 'preview' ? 'border accent-bg-soft' : 'text-secondary-token hover-surface border border-transparent'
          }`}
        >
          <Eye className="h-3 w-3" aria-hidden="true" />
          {t(locale, 'notesPreview')}
        </button>
      </div>

      {mode === 'edit' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={5}
          placeholder={placeholder}
          className="w-full resize-y rounded-xl border border-subtle-token surface-muted p-3 font-mono text-xs leading-relaxed text-primary-token placeholder:font-sans placeholder:text-muted-token"
        />
      ) : (
        <div className="min-h-[120px] space-y-1.5 rounded-xl border border-subtle-token surface-muted p-3 text-xs text-primary-token">
          {!value.trim() ? (
            <p className="text-muted-token">{placeholder}</p>
          ) : (
            blocks.map((block, idx) => {
              if (block.type === 'code') {
                return (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-lg border border-subtle-token surface-card"
                  >
                    <div className="flex items-center justify-between border-b border-subtle-token px-2.5 py-1 text-[10px] text-muted-token">
                      <span className="font-mono">{block.lang || 'code'}</span>
                      <button
                        type="button"
                        onClick={() => void copyCode(block.content, idx)}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover-surface text-secondary-token"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="h-3 w-3 accent-text" />
                            {t(locale, 'copiedCode')}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t(locale, 'copyCode')}
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto p-2.5 font-mono text-[11px] leading-relaxed">
                      <code>{block.content}</code>
                    </pre>
                  </div>
                );
              }

              if (block.type === 'checkbox') {
                return (
                  <label key={idx} className="flex cursor-pointer items-center gap-2 py-0.5">
                    <input
                      type="checkbox"
                      checked={block.checked}
                      onChange={() => toggleCheckbox(block.lineIndex)}
                      className="h-3.5 w-3.5 rounded accent-[var(--space-accent)]"
                    />
                    <span className={block.checked ? 'text-muted-token line-through' : ''}>
                      {renderInlineCode(block.text)}
                    </span>
                  </label>
                );
              }

              if (block.type === 'heading') {
                return (
                  <p key={idx} className="pt-1 text-xs font-semibold text-primary-token">
                    {block.text}
                  </p>
                );
              }

              if (block.type === 'bullet') {
                return (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                    <span>{renderInlineCode(block.text)}</span>
                  </div>
                );
              }

              if (!block.text.trim()) {
                return <div key={idx} className="h-1" />;
              }

              return <p key={idx}>{renderInlineCode(block.text)}</p>;
            })
          )}
        </div>
      )}
    </div>
  );
}
