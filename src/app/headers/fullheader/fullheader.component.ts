import { Component, Input, Injector, ViewChild, ElementRef, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { SignOutActionService } from '../../user/signout/sign-out-action.service';
import { MatToolbarModule } from '@angular/material/toolbar';


@Component({
  selector: 'app-fullheader',
  standalone: true,
  imports: [MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule],
  templateUrl: './fullheader.component.html',
  styleUrl: './fullheader.component.scss'
})
export class FullHeaderComponent {

  @Input() title?: string | null;

  private readonly injector = inject(Injector);
  @ViewChild('menuButton', { read: ElementRef }) private menuButton?: ElementRef<HTMLButtonElement>;

  async onSignOut(): Promise<void> {
    const signedOut = await this.injector.get(SignOutActionService).requestSignOut();
    if (!signedOut) this.menuButton?.nativeElement.focus();
  }
}
