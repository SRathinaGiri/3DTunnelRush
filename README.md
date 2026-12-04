<div align="center">

# 🚀 3D Tunnel Rush

**Fly a spacecraft through a twisting neon tunnel. Dodge the spiked mines, grab the crystals. Play flat, or in real stereo 3D and VR.**

[![Play online](https://img.shields.io/badge/▶%20Play%20online-srathinagiri.github.io%2F3DTunnelRush-00b8d9?style=flat-square)](https://srathinagiri.github.io/3DTunnelRush/)
[![Version](https://img.shields.io/badge/version-4.33.1-8b5cf6?style=flat-square)](manifest.json)
[![3D modes](https://img.shields.io/badge/3D-cross--eye%20%7C%20parallel%20%7C%20anaglyph%20%7C%20VR-f97316?style=flat-square)](#-3d-and-vr)
[![Offline](https://img.shields.io/badge/works-offline-10b981?style=flat-square)](#-install-as-an-app)
[![three.js](https://img.shields.io/badge/three.js-WebGL-black?style=flat-square&logo=threedotjs)](https://threejs.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)

### [▶ Play now in your browser](https://srathinagiri.github.io/3DTunnelRush/)

<img src="assets/3DTunnel05.jpg" alt="3D Tunnel Rush gameplay" width="820">

🪔 *Part of the [Diwali Mega Gift Week 2026](https://srathinagiri.github.io/#gift-week): one free app every day, 6–12 November.*

</div>

---

## 🎮 How to play

Steer your ship up, down, left and right inside the tunnel. **Avoid the red spiked mines** and **collect the green crystals**. Every 1,000 m the speed surges and the level changes. Switch between the chase camera and the cockpit view at any time.

| Action | Keyboard | Touch | Meta Quest |
|---|---|---|---|
| Steer | Arrow keys or W A S D | Touch the side of the screen you want to go to, or swipe | Thumbstick |
| Start / resume | `Space` / `Enter` | Tap the menu buttons | Trigger or `A` / `X` |
| Pause | `P` / `Esc` | ⏸ | Menu button |
| Chase ↔ cockpit view | `V` | 🎥 | `B` / `Y` |
| Tilt steering | — | 📱 (uses the phone's gyroscope) | — |
| Sound on / off | `M` | 🔊 | — |

## 📸 Screenshots and videos

<p align="center">
  <img src="assets/3DTunnel01.jpg" width="48%" alt="3D Tunnel Rush screenshot 1" />
  <img src="assets/3DTunnel02.jpg" width="48%" alt="3D Tunnel Rush screenshot 2" />
  <img src="assets/3DTunnel03.jpg" width="48%" alt="3D Tunnel Rush screenshot 3" />
  <img src="assets/3DTunnel04.jpg" width="48%" alt="3D Tunnel Rush screenshot 4" />
</p>

🎥 Gameplay videos: [Parallel 3D](assets/pview3dtunnel.mp4) · [Cross-eye 3D](assets/xview3dtunnel.mp4)

## 👓 3D and VR

- **2D**, **Parallel** and **Cross-eye** side-by-side (no glasses needed for cross-eye), **Anaglyph** (red/cyan glasses), and **Smart glasses** half-SBS for RayNeo Air, XREAL, Rokid and TCL.
- Adjust eye separation, the focal plane and left/right swap live from the pause menu.
- **Meta Quest (WebXR):** tap **🥽 VR** in the Quest browser for a full immersive flight with head tracking and controller steering. The score and crosshair float in front of you.

Tested on Meta Quest 3 and RayNeo Air. Other WebXR headsets and 16:9 SBS glasses should work.

## 📲 Phone as controller

Playing on a TV or smart glasses? Open **📲 Phone controller** (menu header or pause panel) to get a 6-digit code. Open the link it shows on a phone on the **same Wi-Fi**, enter the code, and **tilt the phone to steer**. The phone also has OK, ⏸ Pause, 🎥 View and 🎯 Re-level buttons, and shows your level, score and lives.

Pairing uses the free PeerJS signalling server once to introduce the two devices. After that, steering goes **directly between your devices**, and the game itself stays offline.

## 📲 Install as an app

- **Android (Chrome or Edge):** browser menu `⋮` → **Install app**.
- **iPhone / iPad (Safari):** Share → **Add to Home Screen**.
- **Windows / Mac:** click the install icon in the address bar.

Once installed it works fully offline. No account, no ads, no tracking.

> ⚠️ **Health notice:** the game has fast motion, flashing light effects during speed surges, and stereoscopic depth. If you are prone to photosensitive seizures or motion sickness, take care. If you feel eye strain or dizziness, pause (`P` or ⏸) and lower the eye-separation slider.

---

## 📱 Android app

Download the `.apk` from the [latest release](https://github.com/SRathinaGiri/3DTunnelRush/releases/latest) and open it on your phone (allow installing from your browser when asked). Later APKs install over it and keep your progress.

<sub>For developers: `npm run sync` copies the game into the Capacitor project in `android/`. Every push to `main` runs `.github/workflows/android-apk.yml`, which builds a signed APK and an `.aab` for Google Play and publishes them as a release; it needs the repository secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD` and, if needed, `ANDROID_KEY_ALIAS`. Without them it only checks that the app builds.</sub>

## 🛠 For developers

<details>
<summary><b>Run locally</b></summary>

The game uses native ES modules, so serve it from any static web server:

```bash
python -m http.server 8085      # or: npx http-server -p 8085
```

Then open <http://localhost:8085>. three.js and PeerJS are bundled in `js/lib`, so nothing is fetched from a CDN.

</details>

<details>
<summary><b>How the 3D modes work</b></summary>

- **WebXR:** `🥽 VR` requests an `immersive-vr` session. three.js handles headset rendering, lens distortion, IPD and 6DoF tracking. The HUD (`hud3d.js`) is anchored 3.5 m in front of the headset.
- **Smart glasses (HSBS):** each eye is rendered at a 16:9 aspect into a half-width viewport. The glasses stretch each half back to 16:9, so the picture is undistorted.
- **Anaglyph:** a 2-pass red/cyan colour-matrix shader. If you see ghosting on very saturated levels, lower the eye separation.
- **Viewport:** the renderer sizes itself from the element bounds and `devicePixelRatio`, so it adapts to portrait, landscape, desktop and VR browser windows.

</details>

<details>
<summary><b>Phone-controller security</b></summary>

`js/link.js` and `js/pad.js` use the official PeerJS client 1.5.5 (MIT, bundled unmodified as `js/lib/peerjs.min.js`; provenance in `js/lib/peerjs.LICENSE.txt`). The public signalling server `0.peerjs.com` introduces the devices once, and Google's public STUN server helps them find a route. TURN relays are disabled (STUN only), so game data never passes through a third party. After pairing, a WebRTC data channel carries tilt (~30 per second) and button presses. Only whitelisted buttons are accepted, and if tilt messages stop for 0.5 s the ship stops steering.

The 6-digit code (cryptographically random, 900,000 possibilities) is convenience pairing, not strong authentication. Someone who guessed an active code could steer your game while it is open. A newer phone replaces an older one, and **Disconnect** closes the code.

</details>

<details>
<summary><b>Project structure</b></summary>

```
index.html            app shell and controls drawer
controller.html       phone controller page (pairs with the game by code)
manifest.json         PWA manifest
sw.js                 service worker (offline cache; deletes only its own old caches)
css/styles.css        layout and design system
js/app.js             game loop and lifecycle
js/renderer.js        stereo 3D render engine (2D, parallel, cross-eye, anaglyph, HSBS, WebXR)
js/tunnel.js          procedural curved tunnel and obstacles
js/player.js          spacecraft physics and effects
js/hud3d.js           in-scene HUD and reticle
js/controls.js        keyboard, touch and gyroscope input
js/audio.js           Web Audio synthesiser
js/ui.js              menus and saved settings
js/link.js, js/pad.js phone controller pairing and page logic
js/lib/               three.js and PeerJS (bundled)
assets/               screenshots, videos and favicon
```

</details>

## 📄 License

[MIT](LICENSE) © S. Rathinagiri. three.js and PeerJS are MIT-licensed.
