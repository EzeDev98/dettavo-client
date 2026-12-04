// The route table: first-run screens, the installed app and development pages.
import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router';
import AppFrame from '@shared/components/layout/AppFrame.jsx';
import AppShell from '@app/AppShell.jsx';
import InstallGuard from './guards/InstallGuard.jsx';
import { ROUTES } from './routes.js';
import OnboardingScreen from '@features/install/OnboardingScreen.jsx';
import InstallScreen from '@features/install/InstallScreen.jsx';
import HomeScreen from '@features/projects/HomeScreen.jsx';
import EditorScreen from '@features/editor/EditorScreen.jsx';

const ComponentGallery = import.meta.env.DEV ? lazy(() => import('@app/dev/gallery/ComponentGallery.jsx')) : null;
const ProjectEventsPage = import.meta.env.DEV ? lazy(() => import('@app/dev/events/ProjectEventsPage.jsx')) : null;

function FirstRunFrame() {
  return (
    <AppFrame>
      <Outlet />
    </AppFrame>
  );
}

export default function AppRoutes({ location }) {
  return (
    <Routes location={location}>
      {ComponentGallery && (
        <Route path={ROUTES.gallery} element={<Suspense fallback={null}><ComponentGallery /></Suspense>} />
      )}
      {ProjectEventsPage && (
        <Route path={ROUTES.projectEvents} element={<Suspense fallback={null}><ProjectEventsPage /></Suspense>} />
      )}

      <Route element={<FirstRunFrame />}>
        <Route path={ROUTES.onboarding} element={<OnboardingScreen />} />
        <Route path={ROUTES.install} element={<InstallScreen />} />
      </Route>

      <Route
        element={
          <InstallGuard redirectTo={ROUTES.install}>
            <AppShell />
          </InstallGuard>
        }
      >
        <Route path={ROUTES.setup} element={null} />
        <Route path={ROUTES.projects} element={<HomeScreen />} />
        <Route path={ROUTES.project} element={<EditorScreen />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.onboarding} replace />} />
    </Routes>
  );
}
