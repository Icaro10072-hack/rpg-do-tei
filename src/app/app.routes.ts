import { Routes } from '@angular/router';
import { MenuShell } from './menu/menu-shell';

export const routes: Routes = [
  {
    // O "casco" do menu (topo, navegação de baixo, modais) fica fixo;
    // só o miolo troca conforme a rota.
    path: '',
    component: MenuShell,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'RPG do T&Í - Arena das Eras ⚔️',
        loadComponent: () => import('./menu/paginas/inicio').then((m) => m.Inicio),
      },
      { path: 'eras', loadComponent: () => import('./menu/paginas/eras').then((m) => m.Eras) },
      {
        path: 'cartas',
        loadComponent: () => import('./menu/paginas/cartas').then((m) => m.Cartas),
      },
      { path: 'baus', loadComponent: () => import('./menu/paginas/baus').then((m) => m.Baus) },
      { path: 'loja', loadComponent: () => import('./menu/paginas/loja').then((m) => m.Loja) },
    ],
  },
  // Fase 1: a arena ainda é o jogo antigo, dentro de uma moldura.
  {
    path: 'arena/:modo',
    loadComponent: () => import('./arena/arena-legada').then((m) => m.ArenaLegada),
  },
  { path: '**', redirectTo: '' },
];
