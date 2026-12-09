(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const clock = $('#clock'), date = $('#date'), greeting = $('#greeting');
  const updateTime = () => {
    const now = new Date();
    if (clock) clock.textContent = now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true,timeZone:'Asia/Kolkata'});
    if (date) date.textContent = now.toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short',year:'numeric',timeZone:'Asia/Kolkata'});
    if (greeting) {
      const h = Number(new Intl.DateTimeFormat('en-IN',{hour:'numeric',hour12:false,timeZone:'Asia/Kolkata'}).format(now));
      greeting.textContent = h < 12 ? 'GOOD MORNING. THE TRAIL IS YOURS.' : h < 17 ? 'GOOD AFTERNOON. KEEP CLIMBING.' : 'GOOD EVENING. TAKE IN THE VIEW.';
    }
  };
  updateTime(); setInterval(updateTime,1000);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('#year').textContent = new Date().getFullYear();

  const progress = $('#scroll-progress'), progressNumber = $('#progress-number');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const value = max > 0 ? Math.min(100,Math.round(scrollY/max*100)) : 0;
    progress.style.width = value + '%';
    progressNumber.textContent = value + '%';
    document.body.classList.toggle('is-scrolling',scrollY>30);
  };
  addEventListener('scroll',updateProgress,{passive:true}); updateProgress();


  const intro=$('#cinematic-intro');
  const leaveIntro=()=>{if(!intro||intro.classList.contains('is-leaving'))return;intro.classList.add('is-leaving');document.body.classList.remove('intro-active');try{sessionStorage.setItem('raaz-intro-seen','1')}catch(_){}setTimeout(()=>intro.remove(),1050)};
  let introSeen=false;try{introSeen=sessionStorage.getItem('raaz-intro-seen')==='1'}catch(_){}
  if(introSeen||reduced){intro.remove()}else{document.body.classList.add('intro-active');$('#intro-enter').addEventListener('click',leaveIntro);$('#intro-skip').addEventListener('click',leaveIntro);addEventListener('keydown',e=>{if(e.key==='Enter'&&!intro.classList.contains('is-leaving'))leaveIntro()})}
  if(!reduced&&matchMedia('(pointer:fine)').matches){$('.work-card').forEach(card=>{card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.transform=`perspective(900px) rotateX(${(.5-y)*4}deg) rotateY(${(x-.5)*5}deg) translateY(-4px)`});card.addEventListener('pointerleave',()=>card.style.transform='')})}

  // Reveal sections as they enter the viewport. Content stays visible if JS/observer fails.
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
    }),{threshold:.12});
    document.documentElement.classList.add('reveal-ready');
    $('.reveal').forEach(el => revealObserver.observe(el));
    setTimeout(() => $('.reveal').forEach(el => el.classList.add('visible')),1800);
  }

  // Current section navigation.
  const navLinks = $$('.nav-link');
  const sections = ['home','about','journey','work','gallery','github-live','contact'].map(id => document.getElementById(id));
  const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) navLinks.forEach(a => a.classList.toggle('active',a.getAttribute('href') === '#'+entry.target.id));
  }),{rootMargin:'-35% 0px -55% 0px'});
  sections.forEach(s => s && sectionObserver.observe(s));

  // Mobile navigation.
  const menu = $('#mobile-menu'), nav = $('.desktop-nav');
  menu.addEventListener('click',() => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded',String(open));
  });
  navLinks.forEach(a => a.addEventListener('click',() => { nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); }));

  // Gentle mountain parallax, disabled for reduced-motion users.
  const back = $('.hero-mountain-back'), front = $('.hero-mountain-front');
  if (!reduced && innerWidth > 680) {
    addEventListener('scroll',() => {
      const y = Math.min(scrollY,innerHeight);
      back.style.transform = `translate3d(0,${y*.10}px,0)`;
      front.style.transform = `translate3d(0,${y*.18}px,0)`;
    },{passive:true});
  }

  // Project and certificate filters.
  const filters = $$('.filter-btn'), cards = $$('.work-card'), count = $('#work-count');
  filters.forEach(btn => btn.addEventListener('click',() => {
    filters.forEach(b => b.classList.toggle('active',b===btn));
    const type = btn.dataset.filter;
    let visible = 0;
    cards.forEach(card => {
      const show = type === 'all' || card.dataset.type === type;
      card.classList.toggle('hidden',!show);
      if(show) visible++;
    });
    count.textContent = `${String(visible).padStart(2,'0')} ITEMS ON THE TRAIL`;
  }));

  // Trail map pins and checkpoint list.
  const jumpTo = target => {
    const section = document.querySelector(target);
    if (!section) return;
    section.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
    $$('.map-stop').forEach(b => b.classList.toggle('active',b.dataset.target===target));
  };
  $$('.map-stop,.map-marker').forEach(el => {
    el.addEventListener('click',() => jumpTo(el.dataset.target));
    el.addEventListener('keydown',e => { if(e.key==='Enter'||e.key===' '){e.preventDefault();jumpTo(el.dataset.target);} });
  });

  // Gallery lightbox.
  const lightbox = $('#lightbox'), lightboxImage = $('#lightbox-image');
  $$('.gallery-item').forEach(item => item.addEventListener('click',() => {
    lightboxImage.src = item.dataset.full;
    lightboxImage.alt = item.querySelector('img')?.alt || '';
    $('#lightbox-caption').textContent = item.dataset.caption || '';
    lightbox.classList.add('open'); lightbox.setAttribute('aria-hidden','false');
  }));
  const closeLightbox = () => { lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden','true'); };
  $('#lightbox-close').addEventListener('click',closeLightbox);
  lightbox.addEventListener('click',e => { if(e.target===lightbox) closeLightbox(); });
  addEventListener('keydown',e => { if(e.key==='Escape') closeLightbox(); });

  // Personal / travel gallery filters.
  const galleryFilters = $$('.gallery-filter'), galleryItems = $$('.gallery-item');
  galleryFilters.forEach(btn => btn.addEventListener('click',() => {
    galleryFilters.forEach(b => {
      const active = b === btn;
      b.classList.toggle('active',active);
      b.setAttribute('aria-pressed',String(active));
    });
    const category = btn.dataset.galleryFilter;
    galleryItems.forEach(item => {
      item.hidden = category !== 'all' && item.dataset.category !== category;
    });
  }));

  // Resume: opens the browser's print dialog, where the visitor can save as PDF.
  $('#resume-button').addEventListener('click',() => window.open('resume.html','_blank','noopener'));

  // Optional ambient sound. Generated locally with Web Audio; no external audio or autoplay.
  let audioContext = null, noiseSource = null, gainNode = null;
  const soundButton = $('#sound-toggle');
  soundButton.addEventListener('click',async () => {
    try {
      if (!audioContext) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) throw new Error('Audio is not supported in this browser.');
        audioContext = new AudioCtx();
        const buffer = audioContext.createBuffer(1,audioContext.sampleRate*3,audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*.22;
        noiseSource = audioContext.createBufferSource();
        noiseSource.buffer = buffer; noiseSource.loop = true;
        const filter = audioContext.createBiquadFilter(); filter.type='lowpass'; filter.frequency.value=650;
        gainNode = audioContext.createGain(); gainNode.gain.value=0;
        noiseSource.connect(filter).connect(gainNode).connect(audioContext.destination);
        noiseSource.start();
      }
      if(audioContext.state==='suspended') await audioContext.resume();
      const enabled = soundButton.getAttribute('aria-pressed') !== 'true';
      gainNode.gain.setTargetAtTime(enabled ? 0.035 : 0,audioContext.currentTime,.35);
      soundButton.setAttribute('aria-pressed',String(enabled));
      $('.sound-label').textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
    } catch(err) { showToast(err.message || 'Ambient sound is unavailable.'); }
  });

  
  // Live public GitHub repositories. Gracefully fall back if the API is unavailable.
  const repoGrid = $('#github-repos'), repoNote = $('#github-note');
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  async function loadRepositories() {
    if (!repoGrid) return;
    try {
      const response = await fetch('https://api.github.com/users/itsraazk/repos?sort=updated&per_page=6&type=owner', {headers:{Accept:'application/vnd.github+json'}});
      if (!response.ok) throw new Error('GitHub API unavailable');
      const repositories = await response.json();
      const visible = repositories.filter(repo => !repo.fork).slice(0,6);
      if (!visible.length) throw new Error('No public repositories found');
      repoGrid.innerHTML = visible.map(repo => {
        const description = escapeHTML(repo.description || 'A project from my ongoing learning journey.');
        const language = escapeHTML(repo.language || 'Code & experiments');
        const updated = new Date(repo.updated_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
        return `<article class="repo-card"><div class="repo-card-top"><span>PUBLIC REPOSITORY</span><span>↗</span></div><h3>${escapeHTML(repo.name)}</h3><p>${description}</p><div class="repo-meta"><span><i></i>${language}</span><span>★ ${Number(repo.stargazers_count)||0}</span><span>⑂ ${Number(repo.forks_count)||0}</span></div><div class="repo-card-foot"><small>UPDATED ${updated.toUpperCase()}</small><a href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener noreferrer">VIEW SOURCE ↗</a></div></article>`;
      }).join('');
      if (repoNote) repoNote.textContent = 'Showing ' + visible.length + ' recently updated public repositories · Data from GitHub';
    } catch (error) {
      repoGrid.innerHTML = '<div class="repo-loading">Live repository data is temporarily unavailable. <a href="https://github.com/itsraazk?tab=repositories" target="_blank" rel="noopener noreferrer">Browse repositories on GitHub ↗</a></div>';
      if (repoNote) repoNote.textContent = 'GitHub API could not be reached right now.';
    }
  }
  loadRepositories();

  // Interactive visitor terminal. Commands are local and never execute arbitrary code.
  const terminal = $('#terminal-panel'), terminalInput = $('#terminal-input'), terminalOutput = $('#terminal-output');
  const terminalOpen = () => {
    terminal.classList.add('open'); terminal.setAttribute('aria-hidden','false');
    document.body.classList.add('terminal-active'); terminalInput.focus();
  };
  const terminalClose = () => {
    terminal.classList.remove('open'); terminal.setAttribute('aria-hidden','true');
    document.body.classList.remove('terminal-active'); $('#terminal-launch').focus();
  };
  $('#terminal-launch').addEventListener('click',terminalOpen);
  $('#terminal-close').addEventListener('click',terminalClose);
  terminal.addEventListener('click',e => { if(e.target===terminal) terminalClose(); });
  const commands = {
    help: 'Available: help, about, projects, skills, github, contact, clear, date',
    about: 'I am Raj Kumar Singh — Raaz. BCA student, curious builder and future software engineer.',
    projects: 'Current highlights: ReUnite and The Hill Trail portfolio. More builds are on GitHub.',
    skills: 'Currently building: C, HTML, CSS, JavaScript, Git and responsive web development.',
    github: '<a href="https://github.com/itsraazk" target="_blank" rel="noopener noreferrer">Open github.com/itsraazk ↗</a>',
    contact: '<a href="mailto:iamrajk01@gmail.com">Send an email to iamrajk01@gmail.com ↗</a>',
    date: new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
  };
  $('#terminal-form').addEventListener('submit',e => {
    e.preventDefault();
    const command = terminalInput.value.trim().toLowerCase();
    if (!command) return;
    const line = document.createElement('p'); line.className='terminal-command'; line.textContent='visitor@raaz:~$ '+command;
    terminalOutput.append(line);
    if (command === 'clear') terminalOutput.innerHTML='';
    else {
      const result = document.createElement('p'); result.className='terminal-result';
      if (commands[command]) result.innerHTML=commands[command];
      else result.textContent='Command not found. Type "help" to see available commands.';
      terminalOutput.append(result);
    }
    terminalInput.value='';
    terminalOutput.scrollTop=terminalOutput.scrollHeight;
  });
  addEventListener('keydown',e => { if(e.key==='Escape' && terminal.classList.contains('open')) terminalClose(); });

  // Small hidden trail easter egg: type SUMMIT.
  let typed = '';
  const toast = $('#toast');
  let toastTimer;
  function showToast(message) {
    toast.textContent = message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2800);
  }
  addEventListener('keydown',e => {
    if(e.key.length===1 && /[a-z]/i.test(e.key)) {
      typed=(typed+e.key.toLowerCase()).slice(-6);
      if(typed==='summit') { showToast('You found the summit. Keep being curious. ✦'); typed=''; }
    }
  });
})();
