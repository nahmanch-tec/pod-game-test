// The bridge to the iPhone: real vibration, and no bars on the screen. Bundled into www/native.js
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Preferences } from '@capacitor/preferences';
if (Capacitor.isNativePlatform()) {
  let last = 0;
  /* p: a number of milliseconds, or a pattern like [30, 20, 50]. Small numbers are a light tap, big ones a hard hit */
  window.RP_BUZZ = (p) => {
    const now = performance.now(), l = Array.isArray(p) ? p : [p], power = Math.max(...l); if (now - last < 45 && power < 30) return; last = now;
    if (l.length > 3) return void Haptics.notification({ type: power > 90 ? NotificationType.Error : NotificationType.Success });
    let t = 0; l.forEach((ms, i) => { if (i % 2 === 0) { const style = ms >= 30 ? ImpactStyle.Heavy : ms >= 16 ? ImpactStyle.Medium : ImpactStyle.Light; setTimeout(() => Haptics.impact({ style }), t); } t += ms; });
  };
  StatusBar.hide().catch(() => {});
  /* a second copy of the player's game, in the safe memory of the iPhone. If the first one is ever lost, it comes back */
  const KEY = 'podgame2'; let old = null;
  Preferences.get({ key: KEY }).then(({ value }) => { if (value && !localStorage.getItem(KEY)) { localStorage.setItem(KEY, value); location.reload(); return; } setInterval(() => { const v = localStorage.getItem(KEY); if (v && v !== old) { old = v; Preferences.set({ key: KEY, value: v }); } }, 3000); }).catch(() => {});
  const wait = setInterval(() => { if (document.getElementById('load')?.hidden) { clearInterval(wait); SplashScreen.hide(); } }, 120);
}
