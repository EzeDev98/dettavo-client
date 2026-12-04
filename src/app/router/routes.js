// Every route path in the app, defined once.
export const ROUTES = Object.freeze({
  onboarding: '/',
  install: '/install',

  setup: '/setup',
  projects: '/projects',
  project: '/projects/:projectId',

  gallery: '/gallery',
  projectEvents: '/dev/events/:projectId',
});

export const projectPath = (projectId) => ROUTES.project.replace(':projectId', encodeURIComponent(projectId));
