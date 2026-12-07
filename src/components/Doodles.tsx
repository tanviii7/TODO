import React from 'react';
import type { StickerId } from '../shared/types';

export const STICKER_LABELS: Record<StickerId, string> = {
  daisy: 'Daisy',
  tulip: 'Tulip',
  clover: 'Clover',
  bunny: 'Bunny',
  cat: 'Cat',
  bear: 'Bear',
  frog: 'Frog',
  coffee: 'Coffee',
  notebook: 'Notes',
  pencil: 'Pencil',
  sparkle: 'Sparkle',
  star: 'Star'
};

export const DoodleSticker: React.FC<{
  id: StickerId;
  size?: number;
  className?: string;
}> = ({ id, size = 22, className = '' }) => {
  switch (id) {
    case 'daisy':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="16" cy="8.5" r="4.2" fill="#FFFDF9" stroke="#7B618F" strokeWidth="1.5" />
          <circle cx="22.8" cy="13.5" r="4.2" fill="#FFFDF9" stroke="#7B618F" strokeWidth="1.5" />
          <circle cx="20.2" cy="21.5" r="4.2" fill="#FFFDF9" stroke="#7B618F" strokeWidth="1.5" />
          <circle cx="11.8" cy="21.5" r="4.2" fill="#FFFDF9" stroke="#7B618F" strokeWidth="1.5" />
          <circle cx="9.2" cy="13.5" r="4.2" fill="#FFFDF9" stroke="#7B618F" strokeWidth="1.5" />
          <circle cx="16" cy="15.5" r="4.2" fill="#F2CB78" stroke="#7B618F" strokeWidth="1.5" />
        </svg>
      );
    case 'tulip':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 17V28" stroke="#7A9D78" strokeWidth="2" strokeLinecap="round" />
          <path d="M16 24C12 23 10 20 10 18C13 18 15 20 16 24Z" fill="#A8C6A3" stroke="#5B7558" strokeWidth="1.4" />
          <path
            d="M10 11C10 8.5 11.5 6.5 13 6.5C14.2 6.5 15 8.5 16 10C17 8.5 17.8 6.5 19 6.5C20.5 6.5 22 8.5 22 11C22 15 19.5 17.5 16 17.5C12.5 17.5 10 15 10 11Z"
            fill="#DFB6D6"
            stroke="#785370"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'clover':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 17C16 22 17 26 20 28" stroke="#628460" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="4.3" fill="#B2D1AB" stroke="#5A7A57" strokeWidth="1.5" />
          <circle cx="20" cy="12" r="4.3" fill="#B2D1AB" stroke="#5A7A57" strokeWidth="1.5" />
          <circle cx="12" cy="18.5" r="4.3" fill="#B2D1AB" stroke="#5A7A57" strokeWidth="1.5" />
          <circle cx="20" cy="18.5" r="4.3" fill="#B2D1AB" stroke="#5A7A57" strokeWidth="1.5" />
        </svg>
      );
    case 'bunny':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <ellipse cx="12" cy="8.5" rx="2.6" ry="5.5" fill="#FFFDF9" stroke="#6F5B53" strokeWidth="1.5" />
          <ellipse cx="20" cy="8.5" rx="2.6" ry="5.5" fill="#FFFDF9" stroke="#6F5B53" strokeWidth="1.5" />
          <ellipse cx="12" cy="8.8" rx="1.1" ry="3.2" fill="#E8B9C7" />
          <ellipse cx="20" cy="8.8" rx="1.1" ry="3.2" fill="#E8B9C7" />
          <ellipse cx="16" cy="19.5" rx="8.5" ry="7.2" fill="#FFFDF9" stroke="#6F5B53" strokeWidth="1.5" />
          <circle cx="13" cy="18.5" r="1.1" fill="#5D4A43" />
          <circle cx="19" cy="18.5" r="1.1" fill="#5D4A43" />
          <circle cx="10.8" cy="20.6" r="1.5" fill="#F2C6CE" />
          <circle cx="21.2" cy="20.6" r="1.5" fill="#F2C6CE" />
          <path d="M14.8 21.2C15.5 22 16.5 22 17.2 21.2" stroke="#6F5B53" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'cat':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path
            d="M8 14L9.5 7.5L14 11.5H18L22.5 7.5L24 14C25.2 15.5 25.5 17.8 25 20.2C24.2 24 20.8 26.2 16 26.2C11.2 26.2 7.8 24 7 20.2C6.5 17.8 6.8 15.5 8 14Z"
            fill="#F7E8D8"
            stroke="#6C5242"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="12.5" cy="18" r="1.1" fill="#5B4437" />
          <circle cx="19.5" cy="18" r="1.1" fill="#5B4437" />
          <ellipse cx="16" cy="20" rx="1.3" ry="0.9" fill="#DDA1A8" />
          <path d="M6 19H9M6 21.5H9M23 19H26M23 21.5H26" stroke="#6C5242" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'bear':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="9.5" cy="11" r="3.4" fill="#D5B293" stroke="#654938" strokeWidth="1.5" />
          <circle cx="22.5" cy="11" r="3.4" fill="#D5B293" stroke="#654938" strokeWidth="1.5" />
          <ellipse cx="16" cy="18.5" rx="8.5" ry="7.8" fill="#DFBE9F" stroke="#654938" strokeWidth="1.5" />
          <ellipse cx="16" cy="20.5" rx="3.4" ry="2.6" fill="#F9EFE4" />
          <circle cx="12.5" cy="17" r="1.1" fill="#4D3528" />
          <circle cx="19.5" cy="17" r="1.1" fill="#4D3528" />
          <ellipse cx="16" cy="19.6" rx="1.3" ry="0.9" fill="#5A3F30" />
        </svg>
      );
    case 'frog':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="11" cy="11.5" r="3.5" fill="#B6D6A8" stroke="#536E49" strokeWidth="1.5" />
          <circle cx="21" cy="11.5" r="3.5" fill="#B6D6A8" stroke="#536E49" strokeWidth="1.5" />
          <ellipse cx="16" cy="19.2" rx="9" ry="6.8" fill="#B6D6A8" stroke="#536E49" strokeWidth="1.5" />
          <circle cx="11" cy="11.5" r="1.3" fill="#3F4F38" />
          <circle cx="21" cy="11.5" r="1.3" fill="#3F4F38" />
          <circle cx="10.2" cy="19.5" r="1.5" fill="#EBB8C2" />
          <circle cx="21.8" cy="19.5" r="1.5" fill="#EBB8C2" />
          <path d="M13 20C14.5 21.5 17.5 21.5 19 20" stroke="#536E49" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'coffee':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M12 7.5C11.5 9 13 9.8 12.5 11.2M17 7C16.5 8.5 18 9.5 17.5 11" stroke="#9B7E6B" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M8 13.5H21V20.5C21 23.8 18.5 26 14.5 26C10.5 26 8 23.8 8 20.5V13.5Z" fill="#FFFDF9" stroke="#6A5143" strokeWidth="1.5" />
          <path d="M21 15.5H23.2C24.6 15.5 25.5 16.5 25.5 17.8C25.5 19.2 24.5 20.2 23.2 20.2H21" stroke="#6A5143" strokeWidth="1.5" />
          <ellipse cx="14.5" cy="13.5" rx="6.5" ry="1.8" fill="#BA8E6E" stroke="#6A5143" strokeWidth="1.4" />
        </svg>
      );
    case 'notebook':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <rect x="8.5" y="6" width="16" height="20" rx="2.5" fill="#DFD1F2" stroke="#68547E" strokeWidth="1.5" />
          <rect x="12" y="10" width="9" height="4.5" rx="1" fill="#FFFDF9" stroke="#68547E" strokeWidth="1.2" />
          <path d="M6.5 10H10M6.5 16H10M6.5 22H10" stroke="#68547E" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'pencil':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M8.5 23.5L10.5 17.5L20.5 7.5C21.5 6.5 23 6.5 24 7.5L24.5 8C25.5 9 25.5 10.5 24.5 11.5L14.5 21.5L8.5 23.5Z" fill="#F2CE88" stroke="#6A5240" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M18.5 9.5L22.5 13.5" stroke="#6A5240" strokeWidth="1.4" />
          <path d="M8.5 23.5L10.8 22.8L9.2 21.2L8.5 23.5Z" fill="#6A5240" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path
            d="M16 5L18.3 13.7L27 16L18.3 18.3L16 27L13.7 18.3L5 16L13.7 13.7L16 5Z"
            fill="#F4D58D"
            stroke="#8B6F47"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path
            d="M16 5.5L19.1 12.1L26.3 13.1L21 18.1L22.3 25.2L16 21.8L9.7 25.2L11 18.1L5.7 13.1L12.9 12.1L16 5.5Z"
            fill="#EFE09B"
            stroke="#836E45"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};

export const CornerBotanicalDoodle: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="120"
    height="90"
    viewBox="0 0 120 90"
    fill="none"
    className={`pointer-events-none select-none opacity-65 ${className}`}
  >
    <path d="M18 82C26 60 40 42 66 26" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 3" />
    <path d="M40 58C30 52 26 42 30 34C38 36 42 46 40 58Z" fill="var(--secondary-soft)" stroke="var(--secondary)" strokeWidth="1.3" />
    <path d="M52 42C62 46 72 44 76 36C68 32 58 34 52 42Z" fill="var(--secondary-soft)" stroke="var(--secondary)" strokeWidth="1.3" />
    <circle cx="72" cy="22" r="4" fill="var(--bg-card)" stroke="var(--accent)" strokeWidth="1.3" />
    <circle cx="79" cy="26" r="4" fill="var(--bg-card)" stroke="var(--accent)" strokeWidth="1.3" />
    <circle cx="74" cy="33" r="4" fill="var(--bg-card)" stroke="var(--accent)" strokeWidth="1.3" />
    <circle cx="67" cy="29" r="4" fill="var(--bg-card)" stroke="var(--accent)" strokeWidth="1.3" />
    <circle cx="73" cy="27.5" r="3.4" fill="#F2CB78" stroke="var(--accent)" strokeWidth="1.1" />
    <circle cx="96" cy="52" r="2.2" fill="var(--accent-soft)" />
    <circle cx="104" cy="38" r="1.6" fill="var(--accent)" />
  </svg>
);
