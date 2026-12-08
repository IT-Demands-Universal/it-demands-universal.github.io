(function () {
  // Optional: paste a Formspree link (https://formspree.io/f/xxxx) to receive applications without a mail app.
  var ENDPOINT = '';
  var TO = 'itdemandsuniversal@gmail.com';

  // EDIT THESE LISTS to add or remove jobs and tools.
  var JOBS = {
    'Office Equipment': ['Copier', 'Printer', 'Windows Device', 'Mac Device'],
    'Point of Sale / Kiosk': ['Point of Sale', 'Self-Checkout', 'Kiosk', 'ATM', 'Lockers'],
    'Server & Networking': ['Networking', 'Wireless Networking', 'Satellite Networking', 'Server/Storage'],
    'A/V, Signage & Satellite': ['Audio Visual (no in-wall wiring)', 'Digital Signage', 'Satellite TV'],
    'Patch Cabling & Testing (existing cable only)': ['Low Voltage Patch Cabling', 'Fiber Patch Cabling', 'Low Voltage Testing / Certification', 'Fiber Testing / Certification'],
    'Telecom': ['VoIP-SIP'],
    'Retail Services': ['Advertising', 'Fixtures', 'Merchandising'],
    'Other': ['Furniture', 'General Tasks']
  };
  var TOOLS = {
    'Basics': ['Screwdriver set (Phillips, flat, Torx)', 'Precision / small screwdriver set', 'Cordless drill and bits', 'Impact driver', 'Stud finder', 'Level', 'Tape measure', 'Utility knife', 'Flashlight / headlamp', 'Zip ties, Velcro and cable management supplies'],
    'Ladders and lifting': ['Step ladder (6 ft or taller)', 'Extension ladder', 'Hand truck / dolly', 'Able to lift 50 lbs'],
    'Network and cable': ['Laptop (Windows or Mac)', 'RJ45 crimper and connectors', 'Cable tester', 'Tone generator and probe', 'USB-to-serial console cable', 'USB-to-Ethernet adapter', 'Wi-Fi analyzer app or tool', 'Spare patch cables'],
    'Fiber': ['Fiber cleaning kit', 'Optical power meter', 'Visual fault locator', 'Fiber inspection scope'],
    'Office, POS and computers': ['Bootable Windows installer USB', 'Bootable macOS installer', 'Anti-static strap', 'Spare USB drives', 'Experience with card readers and receipt printers'],
    'A/V and signage': ['TV / display mounting hardware', 'Laser level', 'HDMI and display cables', 'Portable test monitor'],
    'Work readiness': ['Reliable vehicle', 'Smartphone with Field Nation app', 'Able to scan or photo documents on site', 'Safety vest and boots', 'General liability insurance', 'Business ID or W-9 ready']
  };
  var EXP = ['Some experience', 'Comfortable', 'Expert'];
  var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var $ = function (id) { return document.getElementById(id); };
  var offs = [];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function renderGroups(target, data, withExp) {
    var h = '';
    Object.keys(data).forEach(function (g) {
      h += '<h3 class="grp">' + esc(g) + '</h3>';
      data[g].forEach(function (item) {
        h += '<div class="job"><label class="q"><input type="checkbox" data-g="' + esc(g) + '" data-i="' + esc(item) + '"><span>' + esc(item) + '</span></label>';
        if (withExp) {
          h += '<select hidden aria-label="Experience with ' + esc(item) + '">' + EXP.map(function (e) { return '<option>' + e + '</option>'; }).join('') + '</select>';
        }
        h += '</div>';
      });
    });
    $(target).innerHTML = h;
  }
  renderGroups('jobList', JOBS, true);
  renderGroups('toolList', TOOLS, false);

  $('jobList').addEventListener('change', function (e) {
    if (e.target.type === 'checkbox') e.target.closest('.job').querySelector('select').hidden = !e.target.checked;
    build();
  });

  $('days').innerHTML = DAYS.map(function (d, i) {
    return '<div class="day"><label class="q" style="border:0;padding:0"><input type="checkbox" data-day="' + i + '"><span>' + d + '</span></label>' +
      '<div class="t"><input type="time" value="08:00" aria-label="' + d + ' start"> to <input type="time" value="17:00" aria-label="' + d + ' end"></div></div>';
  }).join('');

  function renderOffs() {
    offs.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var limit = new Date(); limit.setDate(limit.getDate() + 90);
    $('offs').innerHTML = offs.map(function (o, i) {
      var late = new Date(o.d + 'T12:00:00') < limit;
      return '<li><span>' + o.d + (o.why ? ' – ' + esc(o.why) : '') + (late ? ' <span class="warn">(under 3 months notice: needs my OK)</span>' : '') + '</span><button type="button" data-rm="' + i + '">Remove</button></li>';
    }).join('');
    build();
  }
  $('addOff').onclick = function () {
    if (!$('offDate').value) return;
    offs.push({ d: $('offDate').value, why: $('offWhy').value.trim() });
    $('offDate').value = ''; $('offWhy').value = '';
    renderOffs();
  };
  $('offs').onclick = function (e) {
    var r = e.target.getAttribute('data-rm');
    if (r !== null) { offs.splice(+r, 1); renderOffs(); }
  };

  function split(root) {
    var out = {};
    [].forEach.call(root.querySelectorAll('input[data-i]'), function (b) {
      var g = b.getAttribute('data-g'), n = b.getAttribute('data-i');
      var o = out[g] = out[g] || { yes: [], no: [] };
      if (b.checked) {
        var s = b.closest('.job').querySelector('select');
        o.yes.push(n + (s ? ' [' + s.value + ']' : ''));
      } else o.no.push(n);
    });
    return out;
  }

  function build() {
    var f = $('app'), L = [];
    L.push('FIELD TECH APPLICATION', '',
      'Name: ' + f.name.value, 'Phone: ' + f.phone.value, 'Email: ' + f.email.value,
      'Town / travel: ' + f.town.value, 'Field Nation: ' + f.fn.value, '');
    var jobs = split($('jobList')), tools = split($('toolList'));
    L.push('=== JOBS ===');
    Object.keys(jobs).forEach(function (g) {
      L.push(g + ':', '  CAN DO: ' + (jobs[g].yes.join(', ') || 'none'), '  CANNOT DO: ' + (jobs[g].no.join(', ') || 'none'));
    });
    L.push('', '=== TOOLS ===');
    Object.keys(tools).forEach(function (g) {
      L.push(g + ':', '  HAS: ' + (tools[g].yes.join(', ') || 'none'), '  DOES NOT HAVE: ' + (tools[g].no.join(', ') || 'none'));
    });
    L.push('', '=== AVAILABILITY (will be assigned jobs) ===');
    [].forEach.call($('days').querySelectorAll('.day'), function (r, i) {
      var c = r.querySelector('input[type=checkbox]').checked, t = r.querySelectorAll('input[type=time]');
      L.push(DAYS[i] + ': ' + (c ? t[0].value + '-' + t[1].value : 'NOT available'));
    });
    L.push('', 'Days off:');
    if (!offs.length) L.push('  none listed');
    offs.forEach(function (o) { L.push('  ' + o.d + (o.why ? ' - ' + o.why : '')); });
    if (f.schedNote.value) L.push('', 'Schedule notes: ' + f.schedNote.value);
    L.push('', 'Acknowledged assignment/decline/time-off policy: ' + ($('ack').checked ? 'YES' : 'NO'));
    var t = L.join('\n');
    $('sum').textContent = t;
    return t;
  }

  $('app').addEventListener('input', build);
  $('app').addEventListener('change', build);
  $('copy').onclick = function () {
    var t = build();
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
      function () { $('status').textContent = 'Summary copied.'; },
      function () { $('status').textContent = 'Could not copy. Open the preview and copy it by hand.'; });
  };

  $('app').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = this, st = $('status');
    if (f._gotcha.value) return;
    if (!f.name.value.trim() || !f.phone.value.trim() || !f.email.value.trim()) { st.textContent = 'Please fill in your name, phone and email.'; return; }
    if (!$('ack').checked) { st.textContent = 'Please check the box confirming you understand the scheduling policy.'; return; }
    var text = build();
    var subject = 'Field tech application - ' + f.name.value.trim();
    if (!ENDPOINT) {
      window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      st.textContent = 'Your email app should open with your application. Press send. If it does not, use Copy summary and email it to ' + TO + '.';
      return;
    }
    st.textContent = 'Sending…';
    var d = new FormData(); d.append('subject', subject); d.append('name', f.name.value); d.append('email', f.email.value); d.append('summary', text);
    fetch(ENDPOINT, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; st.textContent = 'Thank you! Your application was sent.'; })
      .catch(function () { st.textContent = 'Something went wrong. Use Copy summary and email it to ' + TO + '.'; });
  });
  build();
})();
