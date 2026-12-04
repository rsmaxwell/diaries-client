import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { EditorSignOutService } from './editor-sign-out.service';

/** Successful sign-out navigation must start after the coordinator resolves. */
export const preventNavigationDuringSignOut: CanDeactivateFn<unknown> = () =>
  !inject(EditorSignOutService).inProgress;
