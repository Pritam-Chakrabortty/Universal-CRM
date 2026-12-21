import { Routes } from '@angular/router';
import { appGuard } from './core/guards/auth.guards';
import { PlaceholderPage } from './shared/components/placeholder-page/placeholder-page';
import { ALL_NAV_ITEMS, BUSINESS_MODULES, NAV_SECTIONS } from './core/navigation/nav.config';

/** section label lookup for placeholder page headers */
const SECTION_LABELS = new Map<string, string>();
for (const section of NAV_SECTIONS) {
  for (const item of section.items) SECTION_LABELS.set(item.id, section.label);
}
for (const [category, items] of Object.entries(BUSINESS_MODULES)) {
  for (const item of items) SECTION_LABELS.set(item.id, category);
}

const placeholderRoutes: Routes = [...ALL_NAV_ITEMS, ...Object.values(BUSINESS_MODULES).flat()]
  .filter((item) => item.id !== 'dashboard')
  .map((item) => ({
    path: item.route.replace(/^\//, ''),
    component: PlaceholderPage,
    data: {
      title: item.label,
      section: SECTION_LABELS.get(item.id) ?? 'WedFlow',
    },
  }),
);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'auth', loadChildren: () => import('./features/auth/auth.routes').then((m) => m.authRoutes) },
  {
    path: 'onboarding',
    loadChildren: () =>
      import('./features/onboarding/onboarding.routes').then((m) => m.onboardingRoutes),
  },
  {
    path: '',
    canActivate: [appGuard],
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then((m) => m.DashboardPage),
      },
      {
        path: 'settings/business-features',
        loadComponent: () =>
          import('./features/settings/business-feature-management').then(
            (m) => m.BusinessFeatureManagementPage,
          ),
      },
      {
        path: 'feature-disabled',
        loadComponent: () =>
          import('./shared/components/feature-disabled/feature-disabled').then(
            (m) => m.FeatureDisabledPage,
          ),
      },
      {
        path: 'ai',
        loadComponent: () => import('./features/ai/ai-chat').then((m) => m.AiChatComponent),
      },
      {
        path: '',
        loadChildren: () => import('./features/crm/crm.routes').then((m) => m.crmRoutes),
      },
      {
        path: '',
        loadChildren: () =>
          import('./features/operations/operations.routes').then((m) => m.operationsRoutes),
      },
      {
        path: '',
        loadChildren: () =>
          import('./features/workspace/workspace.routes').then((m) => m.workspaceRoutes),
      },
      {
        path: '',
        loadChildren: () => import('./features/ops/ops.routes').then((m) => m.opsRoutes),
      },
      ...placeholderRoutes,
    ],
  },
  {
    path: 'portal',
    loadChildren: () => import('./features/portal/portal.routes').then((m) => m.portalRoutes),
  },
  { path: '**', redirectTo: 'dashboard' },
];
