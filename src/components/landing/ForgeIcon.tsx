import type { SVGProps } from 'react';

export type ForgeIconName =
  | 'agent'
  | 'answer'
  | 'arrow'
  | 'check'
  | 'chunk'
  | 'citation'
  | 'close'
  | 'conversation'
  | 'copy'
  | 'document'
  | 'embed'
  | 'evidence'
  | 'external'
  | 'gap'
  | 'index'
  | 'menu'
  | 'moon'
  | 'retrieval'
  | 'routing'
  | 'source'
  | 'sun'
  | 'workspace';

type ForgeIconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  name: ForgeIconName;
  title?: string;
};

function IconGeometry({ name }: { name: ForgeIconName }) {
  switch (name) {
    case 'agent':
      return <><path d="M7 4.5h10l3 3v9l-3 3H7l-3-3v-9z" /><path d="M8 10h8M8 14h5" /><path d="M12 1.5v3M12 19.5v3" /></>;
    case 'answer':
      return <><path d="M4 4h16v14H9l-5 4z" /><path d="M8 9h8M8 13h5" /><path d="m15 14 1.5 1.5L20 12" /></>;
    case 'arrow':
      return <><path d="M4 12h15" /><path d="m14 6 6 6-6 6" /></>;
    case 'check':
      return <path d="m5 12 4 4L19 6" />;
    case 'chunk':
      return <><path d="M3 5h11v5H3zM10 14h11v5H10z" /><path d="M17 5h4v5M3 14h4v5" /></>;
    case 'citation':
      return <><path d="M8 6H4v12h4M16 6h4v12h-4" /><path d="M10 9h2v6M10 15h4" /></>;
    case 'close':
      return <><path d="M5 5l14 14M19 5 5 19" /></>;
    case 'conversation':
      return <><path d="M3 4h14v11H8l-5 4z" /><path d="M9 8h12v11h-4l-3 3v-3" /></>;
    case 'copy':
      return <><path d="M8 8h12v12H8z" /><path d="M16 8V4H4v12h4" /></>;
    case 'document':
      return <><path d="M5 2h10l4 4v16H5z" /><path d="M15 2v5h4M8 11h8M8 15h8M8 19h5" /></>;
    case 'embed':
      return <><path d="M3 4h18v16H3z" /><path d="m9 9-3 3 3 3M15 9l3 3-3 3M13 7l-2 10" /></>;
    case 'evidence':
      return <><path d="M4 4h7v7H4zM13 13h7v7h-7z" /><path d="M11 7h5v6M8 11v5h5" /><path d="m6 7 1.5 1.5L10 6" /></>;
    case 'external':
      return <><path d="M10 5H5v14h14v-5" /><path d="M13 4h7v7M20 4l-9 9" /></>;
    case 'gap':
      return <><path d="M3 12h6M15 12h6" /><path d="m9 8 3 4-3 4M15 8l-3 4 3 4" /><path d="M12 3v3M12 18v3" /></>;
    case 'index':
      return <><path d="m4 6 8-4 8 4-8 4zM4 12l8 4 8-4M4 17l8 4 8-4" /><path d="M12 10v6" /></>;
    case 'menu':
      return <><path d="M3 6h18M3 12h18M3 18h18" /></>;
    case 'moon':
      return <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" />;
    case 'retrieval':
      return <><circle cx="10" cy="10" r="6" /><path d="m14.5 14.5 6 6M7 10h6M10 7v6" /></>;
    case 'routing':
      return <><path d="M4 5h5v5M4 19h5v-5M9 7.5h3c4 0 4 9 8 9M9 16.5h3c4 0 4-9 8-9" /><path d="m17 5 3 2.5-3 2.5M17 14l3 2.5-3 2.5" /></>;
    case 'source':
      return <><path d="M4 3h11l5 5v13H4z" /><path d="M15 3v5h5M7 12h10M7 16h7" /><path d="M1.5 7v14H16" /></>;
    case 'sun':
      return <><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" /></>;
    case 'workspace':
      return <><path d="M3 3h18v18H3zM3 8h18M9 8v13" /><path d="M6 5.5h.01M12 12h6M12 16h4" /></>;
    default:
      return null;
  }
}

export function ForgeIcon({ name, title, className, ...props }: ForgeIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      <IconGeometry name={name} />
    </svg>
  );
}

export function ForgeMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
      <path d="M5 6h20l5 5v6H10l-5-5V6Z" stroke="currentColor" strokeWidth="2" />
      <path d="M10 17h20l5 5v6H15l-5-5v-6Z" stroke="currentColor" strokeWidth="2" />
      <path d="M15 28h20v6H20l-5-5v-1Z" fill="currentColor" />
      <path d="M5 11h20M10 22h20" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
