import type { CSSProperties } from 'react';

/**
 * Centralized Google Material Symbols Rounded configuration & size tokens.
 * Default configuration: Outlined style, FILL=0, wght=400, GRAD=0, opsz=24, size=24px, color=currentColor.
 */
export const MATERIAL_ICON_DEFAULTS = {
  family: 'Material Symbols Rounded',
  fill: 0,
  weight: 400,
  grade: 0,
  opsz: 24,
  sizePx: 24,
} as const;

export const MATERIAL_ICON_SIZES = {
  /** Small inline indicators (16px) */
  xs: 16,
  /** Compact actions (20px) */
  sm: 20,
  /** Standard interface icons (24px) */
  md: 24,
  /** Prominent actions (28px) */
  lg: 28,
  /** Large feature icons (32px) */
  xl: 32,
  /** Empty-state illustrations/icons (40px) */
  '2xl': 40,
} as const;

export type MaterialIconSize = keyof typeof MATERIAL_ICON_SIZES | number;

export const MATERIAL_SYMBOL_NAMES = [
  'account_balance_wallet',
  'account_tree',
  'add',
  'add_box',
  'add_photo_alternate',
  'apartment',
  'arrow_back',
  'arrow_forward',
  'assignment_return',
  'balance',
  'block',
  'bookmark',
  'calculate',
  'calendar_today',
  'cancel',
  'category',
  'chat_bubble',
  'check',
  'check_circle',
  'chevron_left',
  'chevron_right',
  'close',
  'content_copy',
  'credit_card',
  'dark_mode',
  'delete',
  'description',
  'done_all',
  'edit',
  'error',
  'explore',
  'fact_check',
  'favorite',
  'filter_list',
  'flag',
  'forward',
  'gavel',
  'gpp_maybe',
  'group',
  'help',
  'home',
  'inbox',
  'info',
  'inventory_2',
  'key',
  'keyboard_arrow_down',
  'library_add',
  'light_mode',
  'local_fire_department',
  'local_shipping',
  'location_on',
  'lock',
  'login',
  'logout',
  'mail',
  'mark_email_read',
  'menu',
  'menu_book',
  'north_east',
  'notifications',
  'open_in_new',
  'payments',
  'percent',
  'person',
  'person_add',
  'photo_camera',
  'play_arrow',
  'progress_activity',
  'qr_code_2',
  'receipt_long',
  'remove',
  'restart_alt',
  'schedule',
  'search',
  'sell',
  'send',
  'settings',
  'share',
  'shield',
  'shopping_bag',
  'shopping_cart',
  'smartphone',
  'star',
  'storefront',
  'support',
  'trending_up',
  'tune',
  'undo',
  'upload',
  'upload_file',
  'verified_user',
  'videocam',
  'visibility',
  'visibility_off',
  'warning',
] as const;

export type MaterialSymbolName = (typeof MATERIAL_SYMBOL_NAMES)[number] | (string & {});

export interface MaterialIconProps {
  name: MaterialSymbolName;
  size?: MaterialIconSize;
  filled?: boolean;
  weight?: 100 | 200 | 300 | 400 | 500 | 600 | 700;
  grade?: -25 | 0 | 200;
  opsz?: 20 | 24 | 40 | 48;
  label?: string;
  'aria-label'?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
  className?: string;
  style?: CSSProperties;
}

function resolveSizePx(size: MaterialIconSize): number {
  if (typeof size === 'number') return size;
  return MATERIAL_ICON_SIZES[size];
}

export function MaterialIcon({
  name,
  size = 'md',
  filled = false,
  weight = MATERIAL_ICON_DEFAULTS.weight,
  grade = MATERIAL_ICON_DEFAULTS.grade,
  opsz,
  label,
  'aria-label': ariaLabelProp,
  'aria-hidden': ariaHiddenProp,
  className = '',
  style,
}: MaterialIconProps) {
  const px = resolveSizePx(size);
  const resolvedOpsz =
    opsz ?? (px >= 40 ? 40 : px <= 20 ? 20 : MATERIAL_ICON_DEFAULTS.opsz);
  const accessibleLabel = label ?? ariaLabelProp;

  const hasCustomAxes =
    filled ||
    weight !== MATERIAL_ICON_DEFAULTS.weight ||
    grade !== MATERIAL_ICON_DEFAULTS.grade ||
    resolvedOpsz !== MATERIAL_ICON_DEFAULTS.opsz;

  const mergedStyle: CSSProperties = {
    fontSize: `${px}px`,
    width: `${px}px`,
    height: `${px}px`,
    ...(hasCustomAxes
      ? {
          fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${weight}, 'GRAD' ${grade}, 'opsz' ${resolvedOpsz}`,
        }
      : {}),
    ...style,
  };

  return (
    <span
      role={accessibleLabel ? 'img' : undefined}
      aria-label={accessibleLabel}
      aria-hidden={accessibleLabel ? undefined : (ariaHiddenProp ?? true)}
      className={`material-symbols-rounded inline-flex items-center justify-center shrink-0 select-none leading-none align-middle ${className}`}
      style={mergedStyle}
    >
      {name}
    </span>
  );
}
