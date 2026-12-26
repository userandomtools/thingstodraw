import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface RelatedCollectionLink {
  title: string;
  description: string;
  href: string;
  tone?: "mint" | "coral" | "lavender" | "yellow" | "paper";
}

const TONE_CLASSES: Record<NonNullable<RelatedCollectionLink["tone"]>, string> = {
  mint: "bg-mint/55",
  coral: "bg-coral/35",
  lavender: "bg-lavender/75",
  yellow: "bg-yellow/45",
  paper: "bg-surface",
};

export interface CollectionLinksRowProps {
  links: readonly RelatedCollectionLink[];
}

export function CollectionLinksRow({ links }: CollectionLinksRowProps) {
  if (links.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {links.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "flex items-center justify-between gap-3 rounded-card-lg border border-border p-4 shadow-subtle transition-[border-color,box-shadow,transform] duration-[var(--duration-fast)] [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-card",
            TONE_CLASSES[item.tone ?? "paper"],
          )}
        >
          <div className="min-w-0">
            <h3 className="font-display text-base leading-6 font-extrabold text-ink">
              {item.title}
            </h3>
            <p className="text-sm leading-5 text-ink-secondary">
              {item.description}
            </p>
          </div>
          <ArrowRight className="size-4 shrink-0 text-teal" aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}
