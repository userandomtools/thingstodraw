import type { ContentMode } from "./content-mode";
import {
  getRouteDefinition,
  isRouteIdLinkEnabled,
  type RouteDefinition,
  type RouteId,
  ROUTE_REGISTRY,
} from "./route-registry";

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  routeId?: RouteId;
}

/**
 * Feature flags controlling interactive header actions.
 */
export const FEATURE_FLAGS = {
  search: true,
} as const;

export const PRIMARY_NAV_ITEMS: readonly NavLinkItem[] = [
  {
    id: "explore",
    label: "Explore",
    href: getRouteDefinition("explore").path,
    routeId: "explore",
  },
  {
    id: "easy",
    label: "Easy",
    href: getRouteDefinition("easy-things-to-draw").path,
    routeId: "easy-things-to-draw",
  },
  {
    id: "cute",
    label: "Cute",
    href: getRouteDefinition("cute-things-to-draw").path,
    routeId: "cute-things-to-draw",
  },
  {
    id: "guides",
    label: "Guides",
    href: getRouteDefinition("guides").path,
    routeId: "guides",
  },
  {
    id: "tools",
    label: "Tools",
    href: getRouteDefinition("drawing-prompt-generator").path,
    routeId: "drawing-prompt-generator",
  },
];

export const HEADER_CTA = {
  label: "Roll a Drawing",
  href: getRouteDefinition("random-things-to-draw").path,
  routeId: "random-things-to-draw" as RouteId,
} as const;

/**
 * Derives enabled header links from the shared route registry and active mode.
 */
export function getActiveNavItems(
  mode: ContentMode,
  registry: readonly RouteDefinition[] = ROUTE_REGISTRY,
): NavLinkItem[] {
  return PRIMARY_NAV_ITEMS.filter(
    (item) => !item.routeId || isRouteIdLinkEnabled(item.routeId, mode, registry),
  );
}
