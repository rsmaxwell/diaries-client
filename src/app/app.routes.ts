import { RouterModule, Routes } from '@angular/router';
import { DiariesComponent } from './diaries/diaries.component';
import { DiaryComponent } from './diary/diary.component';
import { SigninComponent } from './user/signin/signin.component';
import { RegisterComponent } from './user/register/register.component';
import { AuthGuard } from './auth.guard';
import { preventNavigationDuringSignOut } from './user/signout/sign-out-navigation.guard';
import { StartupRedirectComponent } from './utilities/startupRedirect';
import { FragmentComponent } from './fragment/fragment.component';

exports: [ RouterModule ]

export const routes: Routes = [
    { path: '', component: StartupRedirectComponent },
    { path: 'register', component: RegisterComponent },
    { path: 'signin', component: SigninComponent },
    { path: 'diaries', component: DiariesComponent, canActivate: [AuthGuard], canDeactivate: [preventNavigationDuringSignOut] },
    { path: 'diary/:diaryId', component: DiaryComponent, canActivate: [AuthGuard], canDeactivate: [preventNavigationDuringSignOut] },
    { path: 'diary/:diaryId/:pageId', component: FragmentComponent, canActivate: [AuthGuard], canDeactivate: [preventNavigationDuringSignOut] },
    { path: 'diary/:diaryId/:pageId/:fragmentId', component: FragmentComponent, canActivate: [AuthGuard], canDeactivate: [preventNavigationDuringSignOut] },
];
