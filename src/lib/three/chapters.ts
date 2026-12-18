import * as THREE from "three"

import { HOME_SECTIONS, type HomeSectionId } from "@/data/site"

/** The camera stays on one axis. The matter changes form as sections arrive. */
export const OPENING = {
  desktop: { position: [-1.45, 0.85, 8.1], target: [0.85, 0.12, 0], fov: 42 },
  mobile: { position: [0, 1.35, 9.8], target: [0, 0.15, 0], fov: 50 },
} as const

export const PROJECT_RIM_COLORS: Record<string, number> = {
  uctalent: 0xa989ff,
  guscent: 0xff912b,
  unchainlabs: 0x38bdf8,
  matchtutors: 0x34d399,
}

export type ChapterAnchor = { id: HomeSectionId; top: number }

export function measureChapterAnchors(): ChapterAnchor[] {
  const anchors: ChapterAnchor[] = []
  for (const id of HOME_SECTIONS) {
    const section = document.querySelector<HTMLElement>(`[data-screen]#${id}`)
    if (!section) return []
    anchors.push({ id, top: section.getBoundingClientRect().top + window.scrollY })
  }
  return anchors
}

/** Hold each pose for the full reading time of a tall section or sticky reel. */
export function computeScrollProgress(scrollY: number, anchors: readonly ChapterAnchor[]) {
  for (let i = 1; i < anchors.length; i++) {
    const end = anchors[i].top
    if (scrollY < end) {
      const start = Math.max(anchors[i - 1].top, end - window.innerHeight)
      return i - 1 + THREE.MathUtils.clamp((scrollY - start) / Math.max(1, end - start), 0, 1)
    }
  }
  return Math.max(0, anchors.length - 1)
}
