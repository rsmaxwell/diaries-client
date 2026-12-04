import { MatMenuHarness } from '@angular/material/menu/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { SignOutActionService } from '../../user/signout/sign-out-action.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FullHeaderComponent } from './fullheader.component';

describe('FullHeaderComponent', () => {
  let component: FullHeaderComponent;
  let fixture: ComponentFixture<FullHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FullHeaderComponent],
      providers: [provideNoopAnimations(),
        { provide: SignOutActionService, useValue: { requestSignOut: jasmine.createSpy('requestSignOut').and.resolveTo(false) } }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FullHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('gives every icon button an accessible name', () => {
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
    const labels = buttons.map(button => button.getAttribute('aria-label'));

    expect(labels).toEqual(['Open application menu', 'Favourite diary', 'Share diary']);
  });
  it('offers Sign out in the menu and delegates to the shared action', async () => {
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const menu = await loader.getHarness(MatMenuHarness);
    await menu.open();
    await menu.clickItem({ text: /Sign out/ });
    expect(TestBed.inject(SignOutActionService).requestSignOut).toHaveBeenCalledTimes(1);
  });
});
