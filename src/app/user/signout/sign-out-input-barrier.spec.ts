import { suspendEditorInput } from './sign-out-input-barrier';
import { EditorSignOutService } from './editor-sign-out.service';

describe('sign-out input barrier', () => {
  let root: HTMLElement;
  let outside: HTMLButtonElement;
  let dialog: HTMLElement;
  let restore: (() => void) | undefined;
  beforeEach(() => {
    root = document.createElement('app-root');
    outside = document.createElement('button');
    dialog = document.createElement('div');
    dialog.className = 'sign-out-confirmation';
    document.body.append(root, outside, dialog);
  });
  afterEach(() => {
    restore?.(); restore = undefined;
    root.remove(); outside.remove(); dialog.remove();
  });
  it('blocks competing input outside the confirmation and restores it afterward', () => {
    const click = jasmine.createSpy('click');
    const confirm = jasmine.createSpy('confirm');
    outside.addEventListener('click', click);
    dialog.addEventListener('click', confirm);
    restore = suspendEditorInput(document);
    expect(document.querySelector<HTMLElement>('app-root')?.inert).toBeTrue();
    outside.click(); dialog.click();
    expect(click).not.toHaveBeenCalled();
    expect(confirm).toHaveBeenCalledTimes(1);
    restore(); restore = undefined;
    outside.click();
    expect(click).toHaveBeenCalledTimes(1);
  });
  it('blocks keyboard shortcuts outside the dialog', () => {
    const shortcut = jasmine.createSpy('shortcut');
    outside.addEventListener('keydown', shortcut);
    restore = suspendEditorInput(document);
    const event = new KeyboardEvent('keydown', { key: 'Delete', ctrlKey: true, bubbles: true, cancelable: true });
    expect(outside.dispatchEvent(event)).toBeFalse();
    expect(shortcut).not.toHaveBeenCalled();
  });
  it('restores input after a failed sign-out', async () => {
    const service = new EditorSignOutService(undefined, document);
    service.register({ freeze() {}, settle: async () => { throw new Error('settle failed'); },
      hasUnsavedEdits: () => false, save: async () => {}, releaseLocks: async () => {}, resume() {} });
    const click = jasmine.createSpy('click'); outside.addEventListener('click', click);
    const pending = service.signOut(async () => 'cancel', () => {});
    outside.click(); expect(click).not.toHaveBeenCalled();
    await expectAsync(pending).toBeRejectedWithError('settle failed');
    outside.click(); expect(click).toHaveBeenCalledTimes(1);
  });
});
