import { Menu, Tray, app, nativeImage } from 'electron';
import { PlayerController } from './playerController';
import { ConfigStore } from './store';
import { registerIpc } from './ipc';
import { createWindowManager } from './windows';

let tray: Tray | undefined;

app.on('before-quit', () => {
  tray?.destroy();
  tray = undefined;
});

app.whenReady().then(() => {
  const store = new ConfigStore();
  const windows = createWindowManager(store);
  const player = new PlayerController(windows.getPlayerWindow);

  registerIpc(store, player, windows);
  windows.getMainWindow();
  tray = createTray(windows.showMainWindow);

  app.on('activate', () => {
    windows.showMainWindow();
  });
});

function createTray(showMainWindow: () => void): Tray {
  const icon = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAABXSURBVFhHYxAUFvs/kHjUAaMOGHXAqANId0D6lP8d1w8RhTPSsehHw6MOoMwBi+OwqyEBjzqAZmmAmPgH4VEHjCbCUQeMOmAIOoDKeNQBow4Y6Q4Q+w8Ao0uU/+mKh6IAAAAASUVORK5CYII='
  );
  icon.setTemplateImage(false);
  const tray = new Tray(icon);

  tray.setToolTip('FocusDeck');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      {
        label: 'Open FocusDeck',
        click: showMainWindow
      },
      {
        label: 'Quit',
        click: () => app.quit()
      }
    ])
  );
  tray.on('click', showMainWindow);

  return tray;
}
