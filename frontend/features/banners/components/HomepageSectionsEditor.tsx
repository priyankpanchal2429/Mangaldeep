'use client';

import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Save } from 'lucide-react';
import { HomepageSection } from '@/types';
import { Button, Card, Input, Toggle } from '@/components/ui';

interface HomepageSectionsEditorProps {
  initialSections?: HomepageSection[];
  saving: boolean;
  onSave: (sections: HomepageSection[]) => Promise<void>;
}

export function HomepageSectionsEditor({
  initialSections,
  saving,
  onSave,
}: HomepageSectionsEditorProps) {
  const [sections, setSections] = useState<HomepageSection[]>([]);

  useEffect(() => {
    if (initialSections) {
      setSections([...initialSections].sort((a, b) => a.displayOrder - b.displayOrder));
    }
  }, [initialSections]);

  const moveSection = (index: number, delta: number) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    setSections(copy.map((s, i) => ({ ...s, displayOrder: i + 1 })));
  };

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-charcoal">Homepage Section Order</h2>
          <p className="text-xs text-ink-muted">
            Toggle sections on/off, customize headings, and reorder how customers experience your homepage.
          </p>
        </div>
        <Button
          onClick={() => void onSave(sections.map((s, i) => ({ ...s, displayOrder: i + 1 })))}
          loading={saving}
        >
          <Save className="h-4 w-4" /> Save Layout
        </Button>
      </div>

      <div className="space-y-3">
        {sections.map((section, idx) => (
          <div
            key={section.key}
            className="rounded-xl border border-border-soft bg-ivory-deep/50 p-4 flex flex-col lg:flex-row lg:items-center gap-4"
          >
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                disabled={idx === 0}
                onClick={() => moveSection(idx, -1)}
                aria-label="Move section up"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                disabled={idx === sections.length - 1}
                onClick={() => moveSection(idx, 1)}
                aria-label="Move section down"
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
              <span className="w-28 text-xs font-semibold uppercase tracking-wide text-maroon">
                {section.label}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
              <Input
                value={section.title}
                onChange={(e) =>
                  setSections((prev) =>
                    prev.map((s) => (s.key === section.key ? { ...s, title: e.target.value } : s))
                  )
                }
                placeholder="Section heading"
                aria-label={`${section.label} heading`}
              />
              <Input
                value={section.subtitle}
                onChange={(e) =>
                  setSections((prev) =>
                    prev.map((s) => (s.key === section.key ? { ...s, subtitle: e.target.value } : s))
                  )
                }
                placeholder="Optional subtitle"
                aria-label={`${section.label} subtitle`}
              />
            </div>

            <div className="shrink-0 w-28">
              <Toggle
                checked={section.enabled}
                onChange={(enabled) =>
                  setSections((prev) =>
                    prev.map((s) => (s.key === section.key ? { ...s, enabled } : s))
                  )
                }
                label={section.enabled ? 'Shown' : 'Hidden'}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
