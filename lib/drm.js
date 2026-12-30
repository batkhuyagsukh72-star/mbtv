/* DRM-тэй кино энэ хөтөч дээр тоглох боломжтой эсэх. Хувийн мэдээлэл авахгүй: зөвхөн хөтчийн төрөл, тийм/үгүй */
(function (w) {
  const ua = navigator.userAgent, os = /Android/i.test(ua) ? 'a' : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'i' : 'o';
  const kind = /MMEDramaApp/.test(ua) ? 'app' : /Instagram/i.test(ua) ? 'ig' : /Messenger|MESSENGER|Orca/i.test(ua) ? 'msgr' : /FBAN|FBAV|FB_IAB|FBIOS/.test(ua) ? 'fb' : /; wv\)/.test(ua) ? 'wv' : /SamsungBrowser/.test(ua) ? 'samsung' : /CriOS|Chrome/.test(ua) ? 'chrome' : /Safari/.test(ua) ? 'safari' : 'other';
  const late = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('slow')), ms))]);
  const cfg = t => [{ initDataTypes: t, videoCapabilities: [{ contentType: 'video/mp4; codecs="avc1.42E01E"' }], audioCapabilities: [{ contentType: 'audio/mp4; codecs="mp4a.40.2"' }] }];
  async function widevine() {
    let a; try { a = await late(navigator.requestMediaKeySystemAccess('com.widevine.alpha', cfg(['cenc'])), 8000); } catch (e) { return e.message === 'slow' ? 'slow' : 'no'; }
    let k; try { k = await late(a.createMediaKeys(), 12000); } catch (e) { return e.message === 'slow' ? 'slow' : 'keys'; }
    /* жинхэнэ лицензийн хүсэлт үүсэж байвал л «болно» */
    const id = [0xed, 0xef, 0x8b, 0xa9, 0x79, 0xd6, 0x4a, 0xce, 0xa3, 0xc8, 0x27, 0xdc, 0xd5, 0x1d, 0x21, 0xed], data = [0x12, 0x10, ...Array.from({ length: 16 }, (_, i) => i + 1)], n = 32 + data.length;
    const box = new Uint8Array([0, 0, 0, n, 0x70, 0x73, 0x73, 0x68, 0, 0, 0, 0, ...id, 0, 0, 0, data.length, ...data]), s = k.createSession();
    const got = new Promise(ok => s.addEventListener('message', () => ok('yes'), { once: true }));
    try { await late(s.generateRequest('cenc', box), 12000); return await late(got, 12000); } catch (e) { return e.message === 'slow' ? 'slow' : 'keys'; } finally { try { s.close().catch(() => {}); } catch (e) {} }
  }
  async function fairplay() {
    for (const n of ['com.apple.fps', 'com.apple.fps.1_0']) { try { const a = await late(navigator.requestMediaKeySystemAccess(n, cfg(['sinf', 'skd', 'cenc'])), 8000); await late(a.createMediaKeys(), 8000); return 'yes'; } catch (e) {} }
    try { if (w.WebKitMediaKeys && w.WebKitMediaKeys.isTypeSupported('com.apple.fps.1_0', 'video/mp4')) { new w.WebKitMediaKeys('com.apple.fps.1_0'); return 'yes'; } } catch (e) { return 'keys'; }
    return 'no';
  }
  /* хурдан шалгалт: энгийн хөтөч дээр асуух төдийд хангалттай */
  async function ask() { try { await late(navigator.requestMediaKeySystemAccess('com.widevine.alpha', cfg(['cenc'])), 5000); return 'yes'; } catch (e) { return e.message === 'slow' ? 'slow' : 'no'; } }
  const none = () => !navigator.requestMediaKeySystemAccess && !w.WebKitMediaKeys;
  w.DRM = { b: os + '-' + kind, os, kind, test: () => none() ? Promise.resolve('no') : os === 'i' ? fairplay() : widevine(), quick: () => none() ? Promise.resolve('no') : os === 'i' ? fairplay() : ask() };
})(window);
