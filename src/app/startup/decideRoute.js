// Decides where a launch lands: Onboarding, Setup or Home.
import { env } from '@core/config/env.js';
import { queryClient } from '@core/data/queryClient.js';
import { queryKeys } from '@core/data/queryKeys.js';
import { isRunningAsApp } from '@core/pwa/isPWAInstalled.js';
import { fetchSystemStatus } from '@features/setup/systemStatus.js';
import { ROUTES } from '@app/router/routes.js';

const STATUS_WAIT_MS = 3000;

const tooSlow = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error('Too slow')), ms));

async function areToolsReady() {
  try {
    const status = await Promise.race([
      queryClient.fetchQuery({ queryKey: queryKeys.system.status(), queryFn: () => fetchSystemStatus() }),
      tooSlow(STATUS_WAIT_MS),
    ]);
    return Boolean(status.ready);
  } catch {
    return null;
  }
}

export async function decideRoute() {
  const installed = env.skipInstallGuard || isRunningAsApp();
  if (!installed) return null;

  const ready = await areToolsReady();
  if (ready === false) return ROUTES.setup;

  return ROUTES.projects;
}
