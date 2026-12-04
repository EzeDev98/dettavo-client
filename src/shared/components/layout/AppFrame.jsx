// The window frame: the current screen with an optional footer.
import './AppFrame.css';

export default function AppFrame({ footer, children }) {
  return (
    <div className="ui-app-frame">
      <main className="ui-app-frame__main">{children}</main>
      {footer}
    </div>
  );
}
