import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Products } from './products/products';
import { Admin } from './admin/admin';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'products', component: Products },
  { path: 'admin', component: Admin }
];