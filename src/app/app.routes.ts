import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./tabs/tabs.component').then((m) => m.TabsComponent),
    children: [
      {
        path: 'personagens',
        loadComponent: () => import('./pages/characters/characters.page').then((m) => m.CharactersPage)
      },
      {
        path: 'episodios',
        loadComponent: () => import('./pages/episodes/episodes.page').then((m) => m.EpisodesPage)
      },
      { path: '', redirectTo: 'personagens', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '' }
];
