/* Masar PWA layer: service worker, install card + banner, update prompt. */
(function () {
  'use strict';
  var I = {
    ar: {
      pwaTitle: 'التطبيق على الموبايل',
      pwaBody: 'ثبّت مسار على الشاشة الرئيسية: هيفتح لوحده زي أي أبلكيشن، من غير شريط المتصفح، وبياناتك هي هي على حسابك.',
      pwaInstall: 'ثبّت التطبيق',
      pwaInstalled: 'متثبت على الجهاز ده ✓',
      pwaIosTitle: 'التثبيت على الآيفون',
      pwaIos: 'من سفاري: زرار المشاركة (المربع اللي فيه سهم) → "إضافة إلى الشاشة الرئيسية" → إضافة.',
      pwaAndroidHint: 'من كروم: القائمة (⋮) → "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".',
      pwaOffline: 'التطبيق بيفتح من غير نت، وأي تعديل بيتزامن أول ما النت يرجع.',
      pwaUpdate: 'فيه تحديث جديد جاهز',
      pwaUpdateBtn: 'حدّث',
      pwaNow: 'افتح من الأيقونة عشان تشوفه كتطبيق.',
      pwaDismiss: 'مش دلوقتي'
    },
    en: {
      pwaTitle: 'Install the app',
      pwaBody: 'Add Masar to your home screen: it opens on its own like any app, no browser bar, and your data is the same on your account.',
      pwaInstall: 'Install app',
      pwaInstalled: 'Installed on this device ✓',
      pwaIosTitle: 'Install on iPhone',
      pwaIos: 'In Safari: the Share button (square with an arrow) → "Add to Home Screen" → Add.',
      pwaAndroidHint: 'In Chrome: menu (⋮) → "Install app" or "Add to Home screen".',
      pwaOffline: 'The app opens without a connection, and any change syncs as soon as you are back online.',
      pwaUpdate: 'A new version is ready',
      pwaUpdateBtn: 'Update',
      pwaNow: 'Open it from the icon to see it as an app.',
      pwaDismiss: 'Not now'
    }
  };
  var P = {
    deferred: null,
    installed: false,
    dismissed: false,
    reg: null
  };

  function lang() { try { return (window.S && window.S.lang) === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } }
  function T(k) { return (I[lang()] && I[lang()][k]) || I.ar[k] || k; }
  function standalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) ||
      navigator.standalone === true;
  }
  function isIos() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function isMobile() {
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  }
  function dismissed() {
    try { return localStorage.getItem('masar.pwa.dismiss') === '1'; } catch (e) { return false; }
  }
  function repaint() { try { if (typeof window.render === 'function') window.render(); } catch (e) {} }

  /* ---------- settings card */
  window.pwaCard = function () {
    var canPrompt = !!P.deferred;
    var head = '<div class="card"><h2>' + T('pwaTitle') + '</h2><div class="mut">' + T('pwaBody') + '</div>';
    var body;
    if (standalone()) {
      body = '<div class="mut" style="margin-top:10px"><b>' + T('pwaInstalled') + '</b></div>';
    } else if (canPrompt) {
      body = '<div class="row" style="margin-top:12px"><button class="btn sm" data-pwa="install">' + T('pwaInstall') + '</button></div>';
    } else if (isIos()) {
      body = '<div class="mut" style="margin-top:10px"><b>' + T('pwaIosTitle') + '</b><br>' + T('pwaIos') + '</div>';
    } else {
      body = '<div class="mut" style="margin-top:10px">' + T('pwaAndroidHint') + '</div>' +
        '<div class="row" style="margin-top:10px"><button class="btn sec sm" data-pwa="install">' + T('pwaInstall') + '</button></div>';
    }
    body += '<div class="mut" style="margin-top:10px">' + T('pwaOffline') + '</div>';
    return head + body + '</div>';
  };

  /* ---------- one-time banner (mobile) */
  function banner() {
    if (standalone() || dismissed() || !isMobile()) return;
    if (!(P.deferred || isIos())) return;
    if (document.getElementById('pwa-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'pwa-bar';
    bar.style.cssText = 'position:fixed;inset-inline:10px;bottom:10px;z-index:60;background:linear-gradient(160deg,#6A2931,#531B24);color:#F3ECE2;border-radius:18px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.28);display:flex;gap:10px;align-items:center;font-size:14px';
    bar.innerHTML = '<div style="flex:1">' + T('pwaTitle') + '</div>' +
      '<button class="btn sm" data-pwa="install" style="background:#F3ECE2;color:#531B24">' + T('pwaInstall') + '</button>' +
      '<button data-pwa="dismiss" aria-label="close" style="background:none;border:0;color:#F3ECE2;font-size:20px;line-height:1">×</button>';
    document.body.appendChild(bar);
  }
  window.pwaBanner = banner;

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-pwa]') : null;
    if (!el) return;
    var act = el.getAttribute('data-pwa');
    if (act === 'install') {
      if (P.deferred) {
        P.deferred.prompt();
        P.deferred.userChoice.then(function () { P.deferred = null; repaint(); });
      } else if (isIos()) {
        alert(T('pwaIos'));
      } else {
        alert(T('pwaAndroidHint'));
      }
    } else if (act === 'dismiss') {
      try { localStorage.setItem('masar.pwa.dismiss', '1'); } catch (err) {}
      var b = document.getElementById('pwa-bar');
      if (b) b.remove();
    }
  }, true);

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    P.deferred = e;
    repaint();
    banner();
  });
  window.addEventListener('appinstalled', function () {
    P.deferred = null;
    P.installed = true;
    var b = document.getElementById('pwa-bar');
    if (b) b.remove();
    repaint();
  });

  /* ---------- service worker */
  function toast() {
    if (document.getElementById('pwa-up')) return;
    var t = document.createElement('div');
    t.id = 'pwa-up';
    t.style.cssText = 'position:fixed;inset-inline:10px;bottom:10px;z-index:70;background:#531B24;color:#F3ECE2;border-radius:16px;padding:12px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.3)';
    t.innerHTML = '<div style="flex:1">' + T('pwaUpdate') + '</div>' +
      '<button id="pwa-up-btn" class="btn sm" style="background:#F3ECE2;color:#531B24">' + T('pwaUpdateBtn') + '</button>';
    document.body.appendChild(t);
    document.getElementById('pwa-up-btn').onclick = function () {
      if (P.reg && P.reg.waiting) P.reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      else location.reload();
    };
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { scope: './' }).then(function (reg) {
        P.reg = reg;
        if (reg.waiting && navigator.serviceWorker.controller) toast();
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) toast();
          });
        });
        setTimeout(function () { try { reg.update(); } catch (e) {} }, 4000);
      }).catch(function () {});

      var hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (hadController) location.reload();
      });
    });
  }

  if (isMobile() && !standalone()) setTimeout(banner, 1500);

  /* keep the install banner alive across app re-renders */
  (function () {
    var orig = window.render;
    if (typeof orig !== 'function') return;
    window.render = function () {
      var out = orig.apply(this, arguments);
      setTimeout(banner, 0);
      return out;
    };
  })();
})();
