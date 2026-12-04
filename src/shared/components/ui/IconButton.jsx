// A button that shows only an icon, with an accessible name.
import './IconButton.css';
import { cx } from '@shared/utils/classNames.js';

export default function IconButton({ icon: Icon, label, type = 'button', className, children, ...rest }) {
  return (
    <button type={type} aria-label={label} className={cx('ui-icon-button', className)} {...rest}>
      <Icon aria-hidden="true" focusable="false" />
      {children}
    </button>
  );
}
