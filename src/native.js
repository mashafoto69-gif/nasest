// Bridge to Android features. In a plain browser window.NasestNative stays undefined.
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';

if (Capacitor.isNativePlatform()) {
  window.NasestNative = {
    // time is "HH:MM", or null to switch the reminder off. Resolves false if not permitted.
    async remind(time) {
      await LocalNotifications.cancel({ notifications: [{ id: 1 }] });
      if (!time) return true;
      let p = await LocalNotifications.checkPermissions();
      if (p.display !== 'granted') p = await LocalNotifications.requestPermissions();
      if (p.display !== 'granted') return false;
      const [hour, minute] = time.split(':').map(Number);
      await LocalNotifications.schedule({
        notifications: [{
          id: 1, title: 'Насест', body: 'Яйца ждут тепла',
          schedule: { on: { hour, minute }, allowWhileIdle: true },
          smallIcon: 'ic_stat_egg',
          isExactNotification: false,
        }],
      });
      return true;
    },
    // handler returns false when there is nowhere left to go back to
    onBack(handler) {
      App.addListener('backButton', () => { if (!handler()) App.exitApp(); });
    },
  };
}
