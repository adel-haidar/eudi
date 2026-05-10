import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard').then(m => m.Dashboard),
  },
  {
    path: 'verify',
    loadComponent: () =>
      import('./features/verification/verification-list').then(m => m.VerificationList),
  },
  {
    path: 'verify/:id',
    loadComponent: () =>
      import('./features/verification/verification-detail').then(m => m.VerificationDetail),
  },
  {
    path: 'issue',
    loadComponent: () =>
      import('./features/issuance/issue-credential').then(m => m.IssueCredential),
  },
  {
    path: 'agents',
    loadComponent: () =>
      import('./features/agent-console/agent-console').then(m => m.AgentConsole),
  },
];
