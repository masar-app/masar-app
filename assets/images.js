/* mascot images: base64 parts loaded in parallel (binary upload to the repo is blocked) */
(function(){var p=['assets/char-1.js','assets/char-2.js','assets/char-3.js'];
p.forEach(function(src){var s=document.createElement('script');s.src=src;s.onload=function(){try{render()}catch(e){}};document.head.appendChild(s)})})();
