// Frame of the installed app: shows Service down or Setup when needed, otherwise the screen with the status bar.
import { matchPath, Navigate, Outlet, useLocation } from 'react-router';
import AppFrame from '@shared/components/layout/AppFrame.jsx';
import LoadingScreen from '@shared/components/feedback/LoadingScreen.jsx';
import StatusBar from '@features/editor/StatusBar.jsx';
import ServiceDownScreen from '@features/setup/ServiceDownScreen.jsx';
import SetupScreen from '@features/setup/SetupScreen.jsx';
import { useSystemStatus } from '@features/setup/systemStatus.js';
import { ROUTES } from '@app/router/routes.js';

function firstRunScreen(pathname, { data: status, isPending, isError }) {
  if (isPending) return <LoadingScreen page />;
  if (isError) return <ServiceDownScreen />;
  if (!status.ready && pathname !== ROUTES.setup) return <Navigate to={ROUTES.setup} replace />;
  if (pathname === ROUTES.setup) return <SetupScreen status={status} />;
  return null;
}

export default function AppShell() {
  const { pathname } = useLocation();
  const statusQuery = useSystemStatus();
  const firstRun = firstRunScreen(pathname, statusQuery);

  if (firstRun) return <AppFrame>{firstRun}</AppFrame>;

  let hint;
  if (pathname === ROUTES.projects) hint = 'Drop a file anywhere to start';
  if (matchPath(ROUTES.project, pathname)) {
    hint = 'Click a word to seek · drag to select · Delete to remove · ⌘-scroll the timeline to zoom';
  }

  return (
    <AppFrame footer={<StatusBar hint={hint} />}>
      <Outlet />
    </AppFrame>
  );
}
