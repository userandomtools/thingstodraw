export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  enabled: boolean;
}

/**
 * Feature flags controlling interactive header actions.
 */
export const FEATURE_FLAGS = {
  search: true,
} as const;

/**
 * Central navigation config pointing to live public routes and homepage anchors.
 */
export const PRIMARY_NAV_ITEMS: readonly NavLinkItem[] = [
  { id: "explore", label: "Explore", href: "/#explore", enabled: true },
  { id: "easy", label: "Easy", href: "/easy-things-to-draw", enabled: true },
  { id: "cute", label: "Cute", href: "/cute-things-to-draw", enabled: true },
  { id: "guides", label: "Guides", href: "/how-to-draw-cute-things", enabled: true },
];

export const HEADER_CTA = {
  label: "Roll a Drawing",
  href: "/random-things-to-draw",
} as const;

export function getActiveNavItems(): NavLinkItem[] {
  return PRIMARY_NAV_ITEMS.filter((item) => item.enabled);
}
