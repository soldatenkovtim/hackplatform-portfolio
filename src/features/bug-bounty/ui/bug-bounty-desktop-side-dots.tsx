import { cn } from '@/shared/lib/utils';

type Props = {
  variant: 'a' | 'b';
  className?: string;
};

/** Вертикальные декоратиatные точки по бокам hero (Figma side-a / side-b), цatет — `--Brand-Base`. */
export function BugBountyDesktopSideDots({ variant, className }: Props) {
  const paths =
    variant === 'a'
      ? [
          { opacity: 0.5, d: 'M10.5 0H5.5V5H10.5V0Z' },
          { opacity: 1, d: 'M10.5 182H5.5V187H10.5V182Z' },
          { opacity: 0.5, d: 'M10.5 364H5.5V369H10.5V364Z' },
        ]
      : [
          { opacity: 0.5, d: 'M10.5 0H5.5V4.99787H10.5V0Z' },
          { opacity: 1, d: 'M10.5 182H5.5V186.998H10.5V182Z' },
          { opacity: 0.5, d: 'M10.5 364H5.5V369H10.5V364Z' },
        ];

  return (
    <svg
      aria-hidden
      viewBox="0 0 16 369"
      preserveAspectRatio="xMidYMid meet"
      overflow="visible"
      className={cn('block h-full w-4 shrink-0 text-[var(--Brand-Base,#8A7CF8)]', className)}
    >
      <g fill="currentColor">
        {paths.map((path, index) => (
          <path key={index} opacity={path.opacity} d={path.d} />
        ))}
      </g>
    </svg>
  );
}
