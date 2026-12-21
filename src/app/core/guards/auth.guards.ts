import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { OrgContextService } from '../services/org-context.service';
import type { BusinessCategory } from '../navigation/nav.config';

/** Frontend-only mode: open directly on the main dashboard without login/signup. */
export const appGuard: CanActivateFn = () => true;
export const authGuard: CanActivateFn = () => true;
export const guestGuard: CanActivateFn = () => true;
export const onboardingGuard: CanActivateFn = () => true;

/** Prevents direct URL access to disabled business categories. */
export const businessGuard: CanActivateFn = (route) => {
  const orgContext = inject(OrgContextService);
  const router = inject(Router);
  const businessId = (route.data?.['business'] ?? route.paramMap.get('category')) as
    | BusinessCategory
    | undefined;

  if (!businessId || orgContext.isBusinessEnabled(businessId)) {
    return true;
  }

  return router.createUrlTree(['/feature-disabled'], {
    queryParams: { reason: 'business', id: businessId },
  });
};

/** Prevents direct URL access to disabled business features. */
export const featureGuard: CanActivateFn = (route) => {
  const orgContext = inject(OrgContextService);
  const router = inject(Router);
  const businessId = route.data?.['business'] as BusinessCategory | undefined;
  const featureId = (route.data?.['feature'] ?? route.paramMap.get('featureId')) as
    | string
    | undefined;

  if (!businessId || !featureId) return true;
  if (orgContext.isFeatureEnabled(businessId, featureId)) {
    return true;
  }

  return router.createUrlTree(['/feature-disabled'], {
    queryParams: { reason: 'feature', business: businessId, id: featureId },
  });
};

/** Prevents direct URL access to disabled common platform features. */
export const commonFeatureGuard: CanActivateFn = (route) => {
  const orgContext = inject(OrgContextService);
  const router = inject(Router);
  const commonId = route.data?.['commonFeature'] as string | undefined;

  if (!commonId || orgContext.isCommonFeatureEnabled(commonId)) {
    return true;
  }

  return router.createUrlTree(['/feature-disabled'], {
    queryParams: { reason: 'common', id: commonId },
  });
};
