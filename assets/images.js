/* mascot images: base64 parts loaded in parallel (binary upload to the repo is blocked) */
(function(){var p=['assets/char-1.js?v=20261213c','assets/char-2.js?v=20261213c','assets/char-3.js?v=20261213c','assets/char-4.js?v=20261213c','assets/char-5.js?v=20261213c','assets/char-6.js?v=20261213c','assets/char-7.js?v=20261213c'];
p.forEach(function(src){var s=document.createElement('script');s.src=src;s.onload=function(){try{render()}catch(e){}};document.head.appendChild(s)})})();
