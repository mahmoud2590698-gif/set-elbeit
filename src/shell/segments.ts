// segments.ts — audience segments for ست البيت. Curated rules live in
// src/segments.mjs (lane 2, with minors kept away from adult-only categories).
// This file only adapts them for the UI.
import { tools, ToolMeta } from './registry';
import { SEGMENTS as RAW, segmentsFor } from '../segments.mjs';

export interface Segment { key: string; title: string; icon: string; blurb: string }

const UI: Record<string, { icon: string; blurb: string }> = {
  prep: { icon: '🎒', blurb: 'مذاكرة، واجبات، ومواعيد امتحاناتك في مكان واحد.' },
  secondary: { icon: '📚', blurb: 'خطط الثانوية العامة، عدّ الأيام، وتوزيع المواد.' },
  college: { icon: '🎓', blurb: 'مواعيد المحاضرات والتسليمات، وميزانية الشهر.' },
  bride: { icon: '💍', blurb: 'تجهيزات العروس، ميزانية الفرح، وقوائم الجهاز.' },
  housewife: { icon: '🏡', blurb: 'وجبات، تنظيف، ميزانية البيت، ومتابعة الأسرة.' },
};

export const SEGMENTS: Segment[] = Object.entries(RAW as Record<string, { label: string }>).map(([key, v]) => ({
  key, title: v.label, icon: UI[key].icon, blurb: UI[key].blurb,
}));

const catalogueIndex = new Map<number, { cat: number }>();
for (const t of tools) if (t.catN > 0) catalogueIndex.set(t.id, { cat: t.catN });

export function segmentsOf(t: ToolMeta): string[] {
  return segmentsFor(t.id, catalogueIndex) as string[];
}

export function segmentTools(key: string): ToolMeta[] {
  return tools.filter(t => segmentsOf(t).includes(key));
}

export function segmentCounts(key: string) {
  const mine = segmentTools(key);
  return { total: mine.length, built: mine.filter(t => t.built).length };
}
