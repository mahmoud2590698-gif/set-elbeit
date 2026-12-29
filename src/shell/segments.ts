// segments.ts — audience segments for ست البيت. Curated rules live in
// src/segments.mjs (lane 2, with minors kept away from adult-only categories).
// This file only adapts them for the UI.
import type { ToolMeta } from './tool-types';
import { SEGMENTS as RAW, segmentsFor } from '../segments.mjs';

export interface Segment { key: string; title: string; icon: string; blurb: string }

const UI: Record<string, { icon: string; blurb: string }> = {
  housewife: { icon: '🏡', blurb: 'وجبات، تنظيف، ميزانية البيت، ومتابعة الأسرة.' },
  prep: { icon: '🎒', blurb: 'مذاكرة، واجبات، ومواعيد امتحاناتك في مكان واحد.' },
  secondary: { icon: '📚', blurb: 'خطط الثانوية العامة، عدّ الأيام، وتوزيع المواد.' },
  college: { icon: '🎓', blurb: 'مواعيد المحاضرات والتسليمات، وميزانية الشهر.' },
  bride: { icon: '💍', blurb: 'تجهيزات العروس، ميزانية الفرح، وقوائم الجهاز.' },
};

const ORDER = ['housewife', 'prep', 'secondary', 'college', 'bride'];

export const SEGMENTS: Segment[] = ORDER.map(key => ({
  key, title: (RAW as Record<string, { label: string }>)[key].label, icon: UI[key].icon, blurb: UI[key].blurb,
}));

export function segmentsOf(t: ToolMeta): string[] {
  if (!t.catN) return [];
  const catalogueIndex = new Map([[t.id, { cat: t.catN }]]);
  return segmentsFor(t.id, catalogueIndex) as string[];
}
