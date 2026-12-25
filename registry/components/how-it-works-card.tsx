import type { ReactNode } from "react";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

export type HowItWorksLink = { href: string; label: string };

export type HowItWorksCardClassNames = {
  title?: string;
  point?: string;
  link?: string;
};

/**
 * A page's "how this works": a picture made of icons, a title, the few things
 * worth knowing as a ticked list, and where to go next. Beside a page's tables
 * it says what the page is for, so it needs no paragraph above them.
 *
 * Links are plain `<a>`s; pass `renderLink` to use your router's link.
 */
export function HowItWorksCard({
  icon,
  badge,
  title,
  points,
  links = [],
  renderLink,
  className,
  classNames = {},
}: {
  /** The large icon, e.g. a database. */
  icon: ReactNode;
  /** A smaller icon over its corner, e.g. a shield. */
  badge?: ReactNode;
  title: string;
  points: ReactNode[];
  links?: HowItWorksLink[];
  /** Draws a link, e.g. `({ href, ...props }) => <Link to={href} {...props} />`. */
  renderLink?: (props: { href: string; className: string; children: ReactNode }) => ReactNode;
  className?: string;
  classNames?: HowItWorksCardClassNames;
}) {
  const linkClass = twMerge(
    "text-primary inline-flex items-center gap-1.5 text-sm font-medium hover:underline",
    classNames.link,
  );
  return (
    <section
      aria-label={title}
      className={twMerge(
        "border-primary/30 from-primary/15 via-card to-card text-card-foreground relative flex flex-col gap-4 overflow-hidden rounded-xl border bg-gradient-to-br p-5",
        className,
      )}
    >
      {/* A faint grid, fading out toward the bottom left. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom_left,black,transparent_70%)] bg-[size:24px_24px] opacity-40"
      />
      <div aria-hidden="true" className="text-primary relative size-14 [&>svg]:size-12">
        {icon}
        {badge && (
          <span className="bg-card text-primary absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full [&>svg]:size-5">
            {badge}
          </span>
        )}
      </div>
      <h2 className={twMerge("relative text-lg font-semibold", classNames.title)}>{title}</h2>
      <ul className="relative flex flex-col gap-2.5">
        {points.map((point, index) => (
          <li key={index} className={twMerge("flex items-start gap-2.5 text-sm", classNames.point)}>
            <span className="bg-primary/15 text-primary mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
              <CheckIcon className="size-3.5" aria-hidden />
            </span>
            <span>{point}</span>
          </li>
        ))}
      </ul>
      {links.length > 0 && (
        <div className="relative flex flex-wrap gap-x-5 gap-y-2">
          {links.map((link) => {
            const children = (
              <>
                {link.label}
                <ArrowRightIcon className="size-4" aria-hidden />
              </>
            );
            return (
              <span key={link.href} className="contents">
                {renderLink ? (
                  renderLink({ href: link.href, className: linkClass, children })
                ) : (
                  <a href={link.href} className={linkClass}>
                    {children}
                  </a>
                )}
              </span>
            );
          })}
        </div>
      )}
    </section>
  );
}
