import type { SVGProps } from 'react';

/**
 * A deliberately small, locally-vendored subset of Carbon Icons.
 * Source paths: @carbon/icons-react (Apache-2.0).
 * Keeping the subset local avoids adding a second runtime icon dependency.
 */
export type CarbonIconName =
  | 'arrow-right'
  | 'arrow-up-right'
  | 'checkmark'
  | 'close'
  | 'cloud-upload'
  | 'code'
  | 'copy'
  | 'database'
  | 'deploy'
  | 'document'
  | 'menu'
  | 'moon'
  | 'search'
  | 'settings'
  | 'sun';

type CarbonIconProps = Omit<SVGProps<SVGSVGElement>, 'name'> & {
  name: CarbonIconName;
  size?: number;
};

export function CarbonIcon({ name, size = 20, ...props }: CarbonIconProps) {
  const common = {
    ...props,
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'currentColor',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': props['aria-label'] ? undefined : true,
  };

  switch (name) {
    case 'arrow-right':
      return <svg {...common}><path d="M18 6 16.57 7.393 24.15 15 4 15 4 17 24.15 17 16.57 24.573 18 26 28 16 18 6z" /></svg>;
    case 'arrow-up-right':
      return <svg {...common}><path d="M10 6 10 8 22.59 8 6 24.59 7.41 26 24 9.41 24 22 26 22 26 6 10 6z" /></svg>;
    case 'checkmark':
      return <svg {...common}><path d="M13 24 4 15 5.414 13.586 13 21.171 26.586 7.586 28 9 13 24z" /></svg>;
    case 'close':
      return <svg {...common}><path d="M17.414 16 24 9.414 22.586 8 16 14.586 9.414 8 8 9.414 14.586 16 8 22.586 9.414 24 16 17.414 22.586 24 24 22.586 17.414 16z" /></svg>;
    case 'cloud-upload':
      return (
        <svg {...common}>
          <path d="M11 18 12.41 19.41 15 16.83 15 29 17 29 17 16.83 19.59 19.41 21 18 16 13 11 18z" />
          <path d="M23.5 22H23v-2h.5a4.5 4.5 0 0 0 .36-9L23 11l-.1-.82a7 7 0 0 0-13.88 0L9 11l-.86.01A4.5 4.5 0 0 0 8.5 20H9v2h-.5A6.5 6.5 0 0 1 7.2 9.14a9 9 0 0 1 17.6 0A6.5 6.5 0 0 1 23.5 22Z" />
        </svg>
      );
    case 'code':
      return (
        <svg {...common}>
          <path d="M31 16 24 23 22.59 21.59 28.17 16 22.59 10.41 24 9 31 16z" />
          <path d="M1 16 8 9 9.41 10.41 3.83 16 9.41 21.59 8 23 1 16z" />
          <path d="M5.91 15h20.17v2H5.91z" transform="rotate(-75 15.996 16)" />
        </svg>
      );
    case 'copy':
      return (
        <svg {...common}>
          <path d="M28 10v18H10V10h18m0-2H10a2 2 0 0 0-2 2v18a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2Z" />
          <path d="M4 18H2V4a2 2 0 0 1 2-2h14v2H4Z" />
        </svg>
      );
    case 'database':
      return (
        <svg {...common}>
          <path d="M24 3H8a2 2 0 0 0-2 2v22a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm0 2v6H8V5ZM8 19v-6h16v6Zm0 8v-6h16v6Z" />
          <circle cx="11" cy="8" r="1" /><circle cx="11" cy="16" r="1" /><circle cx="11" cy="24" r="1" />
        </svg>
      );
    case 'deploy':
      return (
        <svg {...common}>
          <path d="m23 2-6 6 1.415 1.402L22 5.818V28H6V12H4v16a2.003 2.003 0 0 0 2 2h16a2.003 2.003 0 0 0 2-2V5.815l3.586 3.587L29 8Z" />
          <path d="M16 24h-4a2.002 2.002 0 0 1-2-2v-4a2.002 2.002 0 0 1 2-2h4a2.002 2.002 0 0 1 2 2v4a2.002 2.002 0 0 1-2 2Zm-4-6v4h4v-4Z" />
        </svg>
      );
    case 'document':
      return (
        <svg {...common}>
          <path d="m25.7 9.3-7-7A1 1 0 0 0 18 2H8a2 2 0 0 0-2 2v24a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V10a1 1 0 0 0-.3-.7ZM18 4.4l5.6 5.6H18ZM24 28H8V4h8v6a2 2 0 0 0 2 2h6Z" />
          <path d="M10 22h12v2H10zM10 16h12v2H10z" />
        </svg>
      );
    case 'menu':
      return <svg {...common}><path d="M4 6h24v2H4zM4 24h24v2H4zM4 12h24v2H4zM4 18h24v2H4z" /></svg>;
    case 'moon':
      return <svg {...common}><path d="M13.503 5.414A15.076 15.076 0 0 0 25.096 23.608a11.113 11.113 0 0 1-7.975 3.39h-.418a11.094 11.094 0 0 1-3.2-21.584M14.98 3a1.002 1.002 0 0 0-.175.016A13.096 13.096 0 0 0 16.63 28.997h.491a13.072 13.072 0 0 0 10.702-5.555 1.01 1.01 0 0 0-.783-1.565A13.08 13.08 0 0 1 15.89 4.38 1.015 1.015 0 0 0 14.98 3Z" /></svg>;
    case 'search':
      return <svg {...common}><path d="m29 27.586-7.552-7.552a11.018 11.018 0 1 0-1.414 1.414L27.586 29ZM4 13a9 9 0 1 1 9 9 9.01 9.01 0 0 1-9-9Z" /></svg>;
    case 'settings':
      return (
        <svg {...common}>
          <path d="M27 16.76V16v-.77l1.92-1.68A2 2 0 0 0 29.3 11l-2.36-4a2 2 0 0 0-2.37-.9l-2.43.82a11.35 11.35 0 0 0-1.31-.75l-.51-2.52A2 2 0 0 0 18.36 2h-4.72a2 2 0 0 0-1.96 1.61l-.51 2.52a11.48 11.48 0 0 0-1.32.75l-2.42-.82A2 2 0 0 0 5.06 7L2.7 11a2 2 0 0 0 .41 2.51L5 15.24V16v.77l-1.89 1.68A2 2 0 0 0 2.7 21l2.36 4a2 2 0 0 0 2.37.9l2.43-.82a11.35 11.35 0 0 0 1.31.75l.51 2.52A2 2 0 0 0 13.64 30h4.72a2 2 0 0 0 1.96-1.61l.51-2.52a11.48 11.48 0 0 0 1.32-.75l2.42.82a2 2 0 0 0 2.37-.9l2.36-4a2 2 0 0 0-.41-2.51Z" />
          <path d="M16 22a6 6 0 1 1 6-6 5.94 5.94 0 0 1-6 6Zm0-10a3.91 3.91 0 0 0-4 4 4 4 0 1 0 4-4Z" fill="var(--fa-surface, #fff)" />
        </svg>
      );
    case 'sun':
      return (
        <svg {...common}>
          <path d="M16 12a4 4 0 1 1-4 4 4.005 4.005 0 0 1 4-4m0-2a6 6 0 1 0 6 6 6 6 0 0 0-6-6Z" />
          <path d="M6.854 5.375h2v4.958h-2z" transform="rotate(-45 7.86 7.856)" />
          <path d="M2 15h5v2H2zM5.375 23.147h4.958v2H5.375zM15 25h2v5h-2zM23.147 21.668h2v4.958h-2zM25 15h5v2h-5zM21.668 6.854h4.958v2h-4.958zM15 2h2v5h-2z" />
        </svg>
      );
    default:
      return null;
  }
}
