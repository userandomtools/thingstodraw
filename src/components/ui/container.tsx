import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type ContainerElement =
  | "div"
  | "section"
  | "main"
  | "header"
  | "footer"
  | "article";

export type ContainerSize = "default" | "narrow";

export interface ContainerProps<T extends ContainerElement = "div"> {
  as?: T;
  size?: ContainerSize;
  className?: string;
  children?: ComponentPropsWithoutRef<T>["children"];
}

const SIZE_CLASSES: Record<ContainerSize, string> = {
  default: "max-w-content",
  narrow: "max-w-narrow",
};

/**
 * Centered layout wrapper matching the shared content width and responsive gutters.
 */
export function Container<T extends ContainerElement = "div">({
  as,
  size = "default",
  className,
  children,
  ...rest
}: ContainerProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof ContainerProps<T>>) {
  const Component = (as ?? "div") as ContainerElement;

  return (
    <Component
      className={cn(
        "mx-auto w-full min-w-0 px-4 sm:px-6 lg:px-8",
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
