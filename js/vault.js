// The key demo on the data vault page. A sample only: nothing here is real data.
(function () {
  var house = document.getElementById('k-house'), you = document.getElementById('k-you');
  var screen = document.getElementById('screen'), says = document.getElementById('says');
  if (!house || !screen) return;
  var records = screen.textContent;
  var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  var scrambled = Array.from({ length: 6 }, function () {
    return Array.from(crypto.getRandomValues(new Uint8Array(60)), function (b) { return chars[b & 63]; }).join('');
  }).join('\n');
  var real = 'Spare house key: lockbox behind the shed\nSafe combination: ask Dana, she has half\nDeed and title: blue folder, second drawer\nRecovery codes: page 2';

  function draw() {
    var h = house.getAttribute('aria-pressed') === 'true', y = you.getAttribute('aria-pressed') === 'true';
    house.lastChild.textContent = h ? 'My key is turned' : 'Turn my key';
    you.lastChild.textContent = y ? 'Your key is turned' : 'Turn your key';
    screen.textContent = h && y ? real : h ? scrambled : records;
    says.textContent = h && y ? 'Both keys turned. This is the note that was stored all along.'
      : h ? 'Only my key turned. Still scrambled, so I can’t read it either. It needs yours next.'
      : y ? 'Only your key turned. Nothing changed. A thief with your key is still looking at fake records.'
      : 'No keys turned. This is what anyone who copies the storage gets: complete payment records for people who don’t exist.';
  }
  [house, you].forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      draw();
    });
  });
})();
