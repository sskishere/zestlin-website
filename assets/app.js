// Zestlin website interactions. Everything runs in the browser and nothing is saved or sent anywhere:
// no cookies, no local storage, no network requests.
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  // ----- menu on small screens
  var menuBtn = $('.menu-btn');
  var nav = $('#site-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // ----- tab lists (arrow keys move between tabs)
  function tabs(list, onSelect) {
    var buttons = $$('[role="tab"]', list);
    function select(btn, focus) {
      buttons.forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      if (focus) btn.focus();
      onSelect(btn, buttons.indexOf(btn));
    }
    buttons.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b, false); });
      b.addEventListener('keydown', function (e) {
        var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        select(buttons[(i + step + buttons.length) % buttons.length], true);
      });
    });
    return { select: select, buttons: buttons };
  }

  // ----- phone with app screens
  var carousel = $('[data-carousel]');
  if (carousel) {
    var screens = $$('[data-screen]', carousel);
    var pauseBtn = $('[data-pause]', carousel);
    var paused = calm;
    var current = 0;
    var t = tabs($('[role="tablist"]', carousel), function (btn, index) {
      current = index;
      screens.forEach(function (img) { img.hidden = img.dataset.screen !== btn.dataset.show; });
    });
    var setPaused = function (value) {
      paused = value;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.textContent = paused ? 'Play' : 'Pause';
    };
    setPaused(paused);
    pauseBtn.addEventListener('click', function () { setPaused(!paused); });
    t.buttons.forEach(function (b) { b.addEventListener('click', function () { setPaused(true); }); });
    var hovering = false;
    carousel.addEventListener('mouseenter', function () { hovering = true; });
    carousel.addEventListener('mouseleave', function () { hovering = false; });
    setInterval(function () {
      if (paused || hovering || document.hidden || carousel.contains(document.activeElement)) return;
      t.select(t.buttons[(current + 1) % t.buttons.length], false);
    }, 3800);
  }

  // ----- mask shuffle: same word lists and shapes as the app (core/Names.kt, ui/Components.kt)
  var mask = $('[data-mask]');
  if (mask) {
    var ADJ = ['Quiet', 'Paper', 'Silver', 'Midnight', 'Gentle', 'Wandering', 'Golden', 'Hidden', 'Lucky', 'Velvet', 'Curious', 'Distant', 'Brave', 'Mellow', 'Electric', 'Amber', 'Misty', 'Humble', 'Cosmic', 'Rustic', 'Sunny', 'Northern', 'Crimson', 'Patient'];
    var NOUN = ['Comet', 'Moon', 'River', 'Lantern', 'Sparrow', 'Monsoon', 'Kite', 'Banyan', 'Harbor', 'Echo', 'Meadow', 'Compass', 'Tiger', 'Lotus', 'Ember', 'Orbit', 'Willow', 'Falcon', 'Pebble', 'Horizon', 'Mango', 'Glacier', 'Fox', 'Peacock'];
    var ACCENTS = ['#FFC56B', '#FF6F7D', '#9AA2FF', '#F6F1E7'];
    var avatar = $('[data-mask-avatar]', mask);
    var nameEl = $('[data-mask-name]', mask);
    var draw = function (seed) {
      var shape = Math.floor(seed / 7) % 4;
      var a = ACCENTS[Math.floor(seed / 3) % 4];
      var b = ACCENTS[(Math.floor(seed / 3) + 3) % 4];
      var tilt = (Math.floor(seed / 11) % 8) * 45;
      var inner = [
        '<circle cx="40" cy="56" r="20" fill="' + a + '"/><path d="M56 26L76 38L62 56Z" fill="' + b + '"/>',
        '<circle cx="50" cy="50" r="27" fill="' + a + '"/><circle cx="60" cy="44" r="22" fill="#1D2138"/><rect x="27" y="64" width="22" height="8" rx="4" fill="' + b + '"/>',
        '<rect x="28" y="30" width="30" height="30" rx="7" fill="' + a + '"/><circle cx="64" cy="64" r="13" fill="' + b + '"/>',
        '<circle cx="50" cy="50" r="26" fill="none" stroke="' + a + '" stroke-width="7"/><circle cx="50" cy="50" r="9" fill="' + b + '"/>',
      ][shape];
      avatar.innerHTML = '<svg viewBox="0 0 100 100"><g transform="rotate(' + tilt + ' 50 50)">' + inner + '</g></svg>';
      nameEl.textContent = ADJ[seed % ADJ.length] + ' ' + NOUN[Math.floor(seed / ADJ.length) % NOUN.length];
      avatar.classList.remove('pop');
      void avatar.offsetWidth;
      avatar.classList.add('pop');
    };
    draw(587); // Distant Comet, as on the app's mask screen
    $('[data-mask-shuffle]', mask).addEventListener('click', function () {
      draw(Math.floor(Math.random() * 2000000));
    });
  }

  // ----- feelings galaxy
  var galaxy = $('[data-galaxy]');
  if (galaxy) {
    var planets = $$('.planet', galaxy);
    var title = $('[data-galaxy-title]', galaxy);
    var line = $('[data-galaxy-line]', galaxy);
    var topics = $('[data-galaxy-topics]', galaxy);
    var note = $('[data-galaxy-note]', galaxy);
    var pick = function (btn) {
      planets.forEach(function (p) { p.setAttribute('aria-pressed', String(p === btn)); });
      var list = btn.dataset.topics ? btn.dataset.topics.split('|') : [];
      title.textContent = btn.dataset.label;
      topics.textContent = '';
      list.forEach(function (label, i) {
        var chip = document.createElement('span');
        chip.className = 'chip';
        chip.style.animationDelay = i * 50 + 'ms';
        chip.textContent = label;
        topics.appendChild(chip);
      });
      if (list.length) {
        line.textContent = 'You would meet people who feel the same. Pick a topic to narrow it down, or just dive in.';
        note.textContent = btn.dataset.note;
        note.hidden = !btn.dataset.note;
      } else {
        line.textContent = btn.dataset.note;
        note.hidden = true;
      }
    };
    planets.forEach(function (p) { p.addEventListener('click', function () { pick(p); }); });
    pick(planets[0]);
  }

  // ----- trust ladder
  var ladder = $('[data-ladder]');
  if (ladder) {
    var SCRIPT = [
      ['you', 'Very. You?'], ['them', 'Same. I needed to talk to someone who does not know me.'],
      ['you', 'That is exactly why I am here.'], ['them', 'Tea or coffee person?'],
      ['you', 'Tea. Always tea.'], ['them', 'Finally, someone sensible.'],
      ['you', 'Want to try an icebreaker card?'], ['them', 'Go on then.'],
      ['you', 'What is a small thing that made you smile this week?'], ['them', 'A stranger held the lift for me. You?'],
      ['you', 'This chat, honestly.'], ['them', 'Ha. Same here.'],
    ];
    var NAMES = ['Talk', 'Photos', 'Keep in touch'];
    var OPENED = [
      '', 'Photos opened. Each one is checked first and shown once.',
      'Keep in touch opened. You are saved in each other\'s Connections.',
    ];
    var chat = $('[data-ladder-chat]', ladder);
    var status = $('[data-ladder-status]', ladder);
    var talk = $('[data-ladder-talk]', ladder);
    var agree = $('[data-ladder-agree]', ladder);
    var ask = $('[data-ladder-ask]', ladder);
    var reset = $('[data-ladder-reset]', ladder);
    var boxes = $$('[data-agree]', ladder);
    var rungs = $$('.rung', ladder);
    var first = chat.innerHTML;
    var level, said;
    var say = function (who, text) {
      var p = document.createElement('p');
      p.className = 'bubble ' + who;
      p.textContent = text;
      chat.appendChild(p);
      chat.scrollTop = chat.scrollHeight;
    };
    var paint = function () {
      rungs.forEach(function (r, i) { r.classList.toggle('on', i < level); r.classList.toggle('current', i === level - 1); });
    };
    var start = function () {
      level = 1; said = 0;
      chat.innerHTML = first;
      boxes.forEach(function (b) { b.checked = false; });
      agree.hidden = true; reset.hidden = true; talk.hidden = false;
      status.textContent = 'Step 1 of 3. Keep talking to unlock the next step.';
      paint();
    };
    talk.addEventListener('click', function () {
      for (var i = 0; i < 6 && said < SCRIPT.length; i += 1, said += 1) say(SCRIPT[said][0], SCRIPT[said][1]);
      talk.hidden = true;
      agree.hidden = false;
      ask.textContent = 'Open ' + NAMES[level] + '?';
      status.textContent = 'You have both talked enough. Now it needs two yeses.';
    });
    boxes.forEach(function (box) {
      box.addEventListener('change', function () {
        var yes = boxes.filter(function (b) { return b.checked; }).length;
        if (yes === 1) status.textContent = 'One yes is not enough. Nothing opens until you both agree.';
        if (yes === 0) status.textContent = 'No pressure. The chat simply carries on at this step.';
        if (yes < 2) return;
        level += 1;
        say('sys', OPENED[level - 1]);
        boxes.forEach(function (b) { b.checked = false; });
        agree.hidden = true;
        paint();
        if (level === 3) {
          status.textContent = 'Step 3 of 3. That took two people, every step of the way.';
          reset.hidden = false;
        } else {
          status.textContent = 'Step ' + level + ' of 3. Keep talking to unlock the next step.';
          talk.hidden = false;
        }
      });
    });
    reset.addEventListener('click', start);
    start();
  }

  // ----- "Wrong number": the opening of the first mind map chat (server/src/wrongnumber/maya.en.json)
  var wn = $('[data-wn]');
  if (wn) {
    var BEATS = [
      { say: ['Is the car outside? Coming down in 5. Don\u2019t tell ANYONE.'], options: ['Wrong number, I think.', 'Who is this?', 'Coming down from where?'] },
      { say: ['Oh no. Sorry. Please delete that.', 'Actually. Can I ask a stranger one thing? You don\u2019t know me, so you have no reason to lie.'], options: ['Ask.', 'I have a minute. Go.'] },
      { say: ['There are 200 people downstairs. It\u2019s my engagement party. I\u2019m sitting on the bathroom floor holding my shoes.', 'Three days ago I got a letter. Two years in Lisbon, restoring old buildings. The only thing I ever wanted. Nobody knows.', 'If you were me. First feeling. Don\u2019t think.'], options: ['Go. You\u2019ll always wonder otherwise.', 'You worked for this. Take what you earned.'] },
    ];
    var wnChat = $('[data-wn-chat]', wn);
    var wnOptions = $('[data-wn-options]', wn);
    var wnReset = $('[data-wn-reset]', wn);
    var wnNote = $('[data-wn-note]', wn);
    var wnLayers = $$('[data-wn-layers] li', wn);
    var wnSay = function (who, text) {
      var p = document.createElement('p');
      p.className = 'bubble ' + who;
      p.textContent = text;
      wnChat.appendChild(p);
      wnChat.scrollTop = wnChat.scrollHeight;
    };
    var wnBeat = function (index) {
      wnOptions.textContent = '';
      if (index >= BEATS.length) {
        wnSay('sys', 'In the app Maya\u2019s night goes on. Your answers filled the first layer of your mind map.');
        wnLayers[0].classList.add('on');
        wnNote.textContent = 'Values is lit. Four more strangers fill the rest, one layer each.';
        wnReset.hidden = false;
        return;
      }
      BEATS[index].say.forEach(function (line) { wnSay('them', line); });
      BEATS[index].options.forEach(function (text) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', function () { wnSay('you', text); wnBeat(index + 1); });
        wnOptions.appendChild(b);
      });
    };
    var wnStart = function () {
      wnChat.textContent = '';
      wnLayers.forEach(function (li) { li.classList.remove('on'); });
      wnNote.textContent = 'Each stranger fills one layer. Answer Maya to light up the first.';
      wnReset.hidden = true;
      wnBeat(0);
    };
    wnReset.addEventListener('click', wnStart);
    wnStart();
  }

  // ----- "Let people find me by username" switch
  var findme = $('[data-findme]');
  if (findme) {
    var findText = $('[data-findme-text]', findme);
    $('[data-findme-switch]', findme).addEventListener('change', function (e) {
      findText.textContent = e.target.checked
        ? 'On. Someone who types your exact username can send you a request.'
        : 'Off. Nobody can look you up.';
    });
  }

  // ----- privacy receipt
  var receipt = $('[data-receipt]');
  if (receipt) {
    var del = $('[data-receipt-delete]', receipt);
    var again = $('[data-receipt-reset]', receipt);
    var done = $('[data-receipt-done]', receipt);
    var erased = function (on) {
      receipt.classList.toggle('erased', on);
      del.hidden = on; again.hidden = !on; done.hidden = !on;
      (on ? again : del).focus();
    };
    del.addEventListener('click', function () { erased(true); });
    again.addEventListener('click', function () { erased(false); });
  }

  // ----- "where you live" on the privacy page
  var regions = $('[data-regions]');
  if (regions) {
    var panels = $$('[role="tabpanel"]', regions);
    var show = function (btn) {
      panels.forEach(function (p) { p.hidden = p.id !== btn.getAttribute('aria-controls'); });
    };
    var rt = tabs($('[role="tablist"]', regions), show);
    show(rt.buttons[0]);
  }

  // ----- share links: /u/<username> has no file, so the host serves 404.html and we fill it in.
  // The name comes only from the address, is checked against the app's username rule,
  // and is written as plain text. Nothing is looked up or sent.
  var userPage = $('[data-user-page]');
  var notFound = $('[data-not-found]');
  if (userPage && notFound) {
    var um = /^\/u\/@?([A-Za-z][A-Za-z0-9_]{2,19})\/?$/.exec(location.pathname);
    if (um) {
      var uname = um[1].toLowerCase();
      $('[data-user-name]', userPage).textContent = '@' + uname;
      $('[data-user-lead]', userPage).textContent = 'Someone shared this Zestlin username with you. To connect, send them a request from inside the app.';
      $('[data-user-type]', userPage).textContent = uname;
      document.title = '@' + uname + ' on Zestlin';
      userPage.hidden = false;
      notFound.hidden = true;
    }
  }

  // ----- gentle reveal while scrolling
  if (!calm && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.band .wrap > *').forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }
})();
