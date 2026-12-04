// A spinner in the current text colour.
import './Spinner.css';
import { cx } from '@shared/utils/classNames.js';

export default function Spinner({ size = 'md', label = 'Loading', decorative = false, className }) {
  return (
    <span
      role={decorative ? undefined : 'status'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      className={cx('ui-spinner', `ui-spinner--${size}`, className)}
    />
  );
}
