import React from 'react';
import {WebTab} from '../types/snippet';

interface LanguageIconProps {
  lang: WebTab;
  size?: number;
  className?: string;
}

/**
 * Crisp, recognizable vector badges for HTML5, CSS3, and JavaScript.
 */
export const LanguageIcon: React.FC<LanguageIconProps> = ({
  lang,
  size = 15,
  className = '',
}) => {
  if (lang === 'html') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 ${className}`}
      >
        <path
          d="M3 2l1.64 18.42L12 22.5l7.36-2.08L21 2H3z"
          fill="#E44D26"
        />
        <path
          d="M12 3.5V20.9l5.95-1.66L19.35 3.5H12z"
          fill="#F16529"
        />
        <path
          d="M12 10.1H8.95l-.2-2.25H12V5.6H6.3l.6 6.75H12V10.1zm0 5.95l-.02.01-2.5-.68-.16-1.8H7.06l.31 3.53 4.61 1.28.02-.01V16.05z"
          fill="#EBEBEB"
        />
        <path
          d="M12 10.1v2.25h2.79l-.26 2.94-2.53.68v2.34l4.62-1.28.03-.38.53-5.94.06-.61H12zm0-4.5v2.25h5.47l.04-.5.1-1.15.05-.6H12z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (lang === 'css') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 ${className}`}
      >
        <path
          d="M3 2l1.64 18.42L12 22.5l7.36-2.08L21 2H3z"
          fill="#264DE4"
        />
        <path
          d="M12 3.5V20.9l5.95-1.66L19.35 3.5H12z"
          fill="#2965F1"
        />
        <path
          d="M12 10.1H7.1l.18 2.25H12V10.1zm0-4.5H6.3l.2 2.25H12V5.6zm0 10.45l-.02.01-2.5-.68-.16-1.8H7.06l.31 3.53 4.61 1.28.02-.01V16.05z"
          fill="#EBEBEB"
        />
        <path
          d="M15.17 12.35l-.26 2.94-2.91.79v2.34l4.62-1.28.03-.38.53-5.94.19-2.25.27-2.97H12v2.25h3.07l-.2 2.25H12v2.25h3.17z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E" />
      <path
        d="M12.95 16.92c.36.6.82 1.04 1.64 1.04.69 0 1.13-.35 1.13-.83 0-.58-.46-.78-1.23-1.12l-.42-.18c-1.22-.52-2.03-1.17-2.03-2.55 0-1.27.97-2.24 2.48-2.24 1.08 0 1.85.37 2.41 1.35l-1.32.85c-.29-.52-.6-.72-1.09-.72-.5 0-.81.32-.81.72 0 .51.31.71 1.04 1.03l.42.18c1.44.62 2.25 1.24 2.25 2.66 0 1.53-1.2 2.36-2.81 2.36-1.58 0-2.59-.75-3.09-1.73l1.43-.82zm-5.51.18c.27.49.52.9 1.12.9.57 0 .93-.22.93-1.09v-5.88h1.74v5.9c0 1.79-1.05 2.6-2.58 2.6-1.38 0-2.18-.72-2.59-1.58l1.38-.85z"
        fill="#1E1B06"
      />
    </svg>
  );
};
