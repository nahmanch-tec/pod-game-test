// The bridge to the iPhone: real vibration, and no bars on the screen. Bundled into www/native.js
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
if (Capacitor.isNativePlatform()) {
  let last = 0;
  /* p: a number of milliseconds, or a pattern like [30, 20, 50]. Small numbers are a light tap, big ones a hard hit */
  window.RP_BUZZ = (p) => {
    const now = performance.now(), l = Array.isArray(p) ? p : [p], power = Math.max(...l); if (now - last < 45 && power < 30) return; last = now;
    if (l.length > 3) return void Haptics.notification({ type: power > 90 ? NotificationType.Error : NotificationType.Success });
    let t = 0; l.forEach((ms, i) => { if (i % 2 === 0) { const style = ms >= 30 ? ImpactStyle.Heavy : ms >= 16 ? ImpactStyle.Medium : ImpactStyle.Light; setTimeout(() => Haptics.impact({ style }), t); } t += ms; });
  };
  StatusBar.hide().catch(() => {});
  const wait = setInterval(() => { if (document.getElementById('load')?.hidden) { clearInterval(wait); SplashScreen.hide(); } }, 120);
}
