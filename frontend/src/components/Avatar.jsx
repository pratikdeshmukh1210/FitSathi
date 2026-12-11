import { AVATAR_COLOR_CLASSES } from '../constants/fitness';

export default function Avatar({ name = 'S', color = 'emerald', size = 'md' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-16 h-16 text-xl',
  };

  const colorClass = AVATAR_COLOR_CLASSES[color] || AVATAR_COLOR_CLASSES.emerald;

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full border font-display font-bold shrink-0 ${sizeMap[size] || sizeMap.md} ${colorClass}`}
    >
      {initials || 'FS'}
    </div>
  );
}
