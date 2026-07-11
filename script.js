document.addEventListener('DOMContentLoaded', () => {

  /* Generic reveal-on-scroll */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* Hero visual reveal */
  const ladder = document.getElementById('ladder');
  if (ladder){
    const ladderObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting){
          ladder.classList.add('in-view');
          ladderObserver.unobserve(ladder);
        }
      });
    }, { threshold: 0.3 });
    ladderObserver.observe(ladder);
  }

  /* Journey horizontal track: reveal nodes + progress bar + drag scroll */
  const track = document.getElementById('journeyTrack');
  const fill = document.getElementById('journeyFill');

  if (track){
    const nodes = track.querySelectorAll('.j-node');
    const nodeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting){
          entry.target.classList.add('in-view');
        }
      });
    }, { root: track, threshold: 0.6 });
    nodes.forEach(n => nodeObserver.observe(n));

    const journeyRail = track.querySelector('.journey-rail');
    const sizeRail = () => {
      if (journeyRail){
        journeyRail.style.width = Math.max(track.scrollWidth - 40, 0) + 'px';
      }
    };
    sizeRail();
    window.addEventListener('resize', sizeRail);

    const updateProgress = () => {
      const max = track.scrollWidth - track.clientWidth;
      const pct = max > 0 ? (track.scrollLeft / max) * 100 : 0;
      fill.style.width = pct + '%';
      if (travelArrow) travelArrow.style.left = pct + '%';
      if (travelLine) travelLine.style.width = pct + '%';
    };
    const travelArrow = document.getElementById('travelArrow');
    const travelLine = document.getElementById('travelLine');
    updateProgress();
    track.addEventListener('scroll', updateProgress, { passive: true });

    /* Drag to scroll */
    let isDown = false, startX, scrollLeftStart;
    track.addEventListener('mousedown', (e) => {
      isDown = true;
      autoScrollPaused = true;
      track.style.cursor = 'grabbing';
      startX = e.pageX - track.offsetLeft;
      scrollLeftStart = track.scrollLeft;
    });
    ['mouseleave','mouseup'].forEach(evt => track.addEventListener(evt, () => {
      if (isDown){
        isDown = false;
        setTimeout(() => { autoScrollPaused = false; }, 800);
      }
      track.style.cursor = 'grab';
    }));
    track.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.2;
      track.scrollLeft = scrollLeftStart - walk;
    });

    /* Let vertical wheel scroll translate to horizontal movement */
    let wheelResumeTimer = null;
    track.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)){
        track.scrollLeft += e.deltaY;
        autoScrollPaused = true;
        clearTimeout(wheelResumeTimer);
        wheelResumeTimer = setTimeout(() => { autoScrollPaused = false; }, 1200);
        e.preventDefault();
      }
    }, { passive: false });

    /* Automatic continuous scroll at a steady, decent pace */
    let autoScrollPaused = false;
    let sectionInView = false;
    const autoScrollSpeed = 2.2; // pixels per frame (~132px/sec at 60fps) — fast, energetic pace

    const journeyCard = track.closest('.journey-card') || track;
    const visibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        sectionInView = entry.isIntersecting;
      });
    }, { threshold: 0.3 });
    visibilityObserver.observe(journeyCard);

    track.addEventListener('touchstart', () => { autoScrollPaused = true; }, { passive: true });
    track.addEventListener('touchend', () => {
      setTimeout(() => { autoScrollPaused = false; }, 1200);
    }, { passive: true });

    const runAutoScroll = () => {
      if (!autoScrollPaused && sectionInView){
        const max = track.scrollWidth - track.clientWidth;
        if (max > 0){
          if (track.scrollLeft >= max - autoScrollSpeed){
            track.scrollLeft = 0;
          } else {
            track.scrollLeft += autoScrollSpeed;
          }
        }
      }
      requestAnimationFrame(runAutoScroll);
    };
    requestAnimationFrame(runAutoScroll);
  }

  /* Smooth anchor scroll offset for sticky nav */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target){
        e.preventDefault();
        const navHeight = document.querySelector('.nav').offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 12;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

});
