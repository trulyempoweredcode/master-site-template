/* =============================================
   MAIN JS
   Mobile nav, accordion, back-to-top, lightbox,
   form AJAX, cookie consent
   ============================================= */

(function () {
  'use strict';

  /* -----------------------------------------
     MOBILE NAVIGATION TOGGLE
     ----------------------------------------- */
  var toggle = document.querySelector('.nav__toggle');
  var mobileMenu = document.querySelector('.nav__mobile');
  var body = document.body;

  if (toggle && mobileMenu) {
    // Mobile sub-menu expand buttons
    var expandBtns = mobileMenu.querySelectorAll('.nav__mobile-expand');

    function closeMenu() {
      toggle.classList.remove('nav__toggle--open');
      mobileMenu.classList.remove('nav__mobile--open');
      mobileMenu.classList.remove('nav__mobile--from-scroll');
      body.style.overflow = '';
      toggle.setAttribute('aria-expanded', 'false');
      // Collapse all open sub-menus
      expandBtns.forEach(function (btn) {
        btn.setAttribute('aria-expanded', 'false');
        var ch = btn.closest('.nav__mobile-group').querySelector('.nav__mobile-children');
        if (ch) ch.hidden = true;
      });
    }

    toggle.addEventListener('click', function () {
      var isOpen = toggle.classList.toggle('nav__toggle--open');
      mobileMenu.classList.toggle('nav__mobile--open', isOpen);
      mobileMenu.classList.remove('nav__mobile--from-scroll');
      body.style.overflow = isOpen ? 'hidden' : '';
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    var mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(function (link) {
      // Don't close menu when clicking dropdown parent links — they toggle submenus
      if (link.closest('.nav__mobile-parent')) return;
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('nav__mobile--open')) {
        closeMenu();
        toggle.focus();
      }
    });

    var mql = window.matchMedia('(min-width: 1100px)');
    mql.addEventListener('change', function (e) {
      if (e.matches && mobileMenu.classList.contains('nav__mobile--open')) {
        closeMenu();
      }
    });

    /* -----------------------------------------
       MOBILE NAV DROPDOWNS (accordion)
       ----------------------------------------- */
    expandBtns.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var children = btn.closest('.nav__mobile-group').querySelector('.nav__mobile-children');
        var isOpen = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!isOpen));
        children.hidden = isOpen;
      });
    });

    // Also toggle dropdown when clicking the parent link text
    var parentLinks = mobileMenu.querySelectorAll('.nav__mobile-parent > .nav__link');
    parentLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var group = link.closest('.nav__mobile-group');
        var btn = group.querySelector('.nav__mobile-expand');
        var children = group.querySelector('.nav__mobile-children');
        if (btn && children) {
          var isOpen = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', String(!isOpen));
          children.hidden = isOpen;
        }
      });
    });
  }

  /* -----------------------------------------
     DESKTOP NAV DROPDOWNS FROM THE KEYBOARD (v1.7.33)
     A mouse opens them on hover (CSS). On the parent button Enter, Space or a
     tap opens and closes the menu; Escape closes it and goes back to the
     button; moving on past the last link, or a click elsewhere, closes it.
     ----------------------------------------- */
  document.querySelectorAll('.nav__dropdown').forEach(function (dropdown) {
    var trigger = dropdown.querySelector('button.nav__link');
    if (!trigger || !dropdown.querySelector('.nav__dropdown-menu')) return;
    function setOpen(open) { trigger.setAttribute('aria-expanded', String(open)); }
    function isOpen() { return trigger.getAttribute('aria-expanded') === 'true'; }
    trigger.addEventListener('click', function () { setOpen(!isOpen()); });
    dropdown.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !isOpen()) return;
      setOpen(false);
      trigger.focus();
    });
    dropdown.addEventListener('focusout', function (e) {
      if (!dropdown.contains(e.relatedTarget)) setOpen(false);
    });
    dropdown.addEventListener('mouseleave', function () { setOpen(false); });
    document.addEventListener('click', function (e) {
      if (!dropdown.contains(e.target)) setOpen(false);
    });
  });

  /* -----------------------------------------
     COMPACT HEADER
     Shows compact bar when scrolled past the main
     header. Full header visible when at top of page.
     ----------------------------------------- */
  var mainNav = document.querySelector('.nav, .nav--two-tier');
  var scrollNav = document.querySelector('.nav-scroll');

  if (mainNav && scrollNav) {
    var navHeight = mainNav.offsetHeight;
    var scrollToggle = scrollNav.querySelector('.nav-scroll__toggle');

    // Compact bar hamburger opens the main mobile menu
    if (scrollToggle && toggle && mobileMenu) {
      scrollToggle.addEventListener('click', function () {
        var isOpen = toggle.classList.toggle('nav__toggle--open');
        mobileMenu.classList.toggle('nav__mobile--open', isOpen);
        if (isOpen) {
          mobileMenu.classList.add('nav__mobile--from-scroll');
        } else {
          mobileMenu.classList.remove('nav__mobile--from-scroll');
        }
        body.style.overflow = isOpen ? 'hidden' : '';
        toggle.setAttribute('aria-expanded', String(isOpen));
      });
    }

    window.addEventListener('scroll', function () {
      if (window.scrollY > navHeight) {
        // Past the header — show compact bar
        scrollNav.classList.add('nav-scroll--visible');
      } else {
        // At or near top — show full header, hide compact bar
        scrollNav.classList.remove('nav-scroll--visible');
      }
    }, { passive: true });
  }

  /* -----------------------------------------
     ACCORDION
     Toggle .accordion__item--open on trigger click.
     Supports multiple independent accordions per page.
     ----------------------------------------- */
  var accordionTriggers = document.querySelectorAll('.accordion__trigger');
  accordionTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var item = trigger.closest('.accordion__item');
      var accordion = trigger.closest('.accordion');
      var isOpen = item.classList.contains('accordion__item--open');

      // Close all siblings in the same accordion
      if (accordion) {
        accordion.querySelectorAll('.accordion__item--open').forEach(function (openItem) {
          openItem.classList.remove('accordion__item--open');
          var btn = openItem.querySelector('.accordion__trigger');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });
      }

      // Toggle clicked item (open if it was closed)
      if (!isOpen) {
        item.classList.add('accordion__item--open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* -----------------------------------------
     TABS (v1.7.26)
     .tabs: one panel shows at a time. Without this script every panel shows,
     so nothing is ever hidden from a visitor whose JavaScript fails.
     Arrow keys move between tabs, as screen readers expect of a tablist.
     ----------------------------------------- */
  document.querySelectorAll('.tabs').forEach(function (tabs) {
    var tabList = Array.prototype.slice.call(tabs.querySelectorAll('.tabs__tab'));
    if (!tabList.length) return;
    function select(tab, focus) {
      tabList.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    var first = tabList.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabList[0];
    select(first, false);
    tabs.classList.add('tabs--ready');
    tabList.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabList[(i + 1) % tabList.length];
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabList[(i - 1 + tabList.length) % tabList.length];
        if (e.key === 'Home') next = tabList[0];
        if (e.key === 'End') next = tabList[tabList.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  /* -----------------------------------------
     BACK TO TOP
     Show button after scrolling 400px.
     ----------------------------------------- */
  var backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        backToTop.classList.add('back-to-top--visible');
      } else {
        backToTop.classList.remove('back-to-top--visible');
      }
    }, { passive: true });

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* -----------------------------------------
     LIGHTBOX
     Click gallery item to open, click overlay
     or close button to dismiss.
     ----------------------------------------- */
  var lightbox = document.querySelector('.lightbox');
  var lightboxImg = lightbox ? lightbox.querySelector('.lightbox__img') : null;
  var lightboxClose = lightbox ? lightbox.querySelector('.lightbox__close') : null;
  var lightboxPrev = lightbox ? lightbox.querySelector('.lightbox__prev') : null;
  var lightboxNext = lightbox ? lightbox.querySelector('.lightbox__next') : null;

  if (lightbox && lightboxImg) {
    var galleryItems = Array.from(document.querySelectorAll('.gallery__item'));
    var currentLightboxIdx = 0;

    function showLightboxAt(idx) {
      if (!galleryItems.length) return;
      currentLightboxIdx = (idx + galleryItems.length) % galleryItems.length;
      var img = galleryItems[currentLightboxIdx].querySelector('img');
      if (!img) return;
      // Re-trigger entrance animation by removing/re-adding the open class
      lightbox.classList.remove('lightbox--open');
      void lightbox.offsetWidth; // force reflow
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || '';
      lightbox.classList.add('lightbox--open');
      body.style.overflow = 'hidden';
    }

    galleryItems.forEach(function (item, i) {
      item.addEventListener('click', function () {
        showLightboxAt(i);
      });
    });

    function closeLightbox() {
      lightbox.classList.remove('lightbox--open');
      body.style.overflow = '';
    }

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function (e) {
        e.stopPropagation();
        showLightboxAt(currentLightboxIdx - 1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', function (e) {
        e.stopPropagation();
        showLightboxAt(currentLightboxIdx + 1);
      });
    }

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('lightbox--open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft' && galleryItems.length > 1) showLightboxAt(currentLightboxIdx - 1);
      else if (e.key === 'ArrowRight' && galleryItems.length > 1) showLightboxAt(currentLightboxIdx + 1);
    });
  }

  /* -----------------------------------------
     ANTI-SPAM: Timestamp + page identifier
     Set _t to page load time (epoch ms) so the
     server can reject instant bot submissions.
     Set _page to the current pathname so server
     error alerts can identify which page hosted
     the broken form.
     ----------------------------------------- */
  var tsField = document.querySelector('input[name="_t"]');
  if (tsField) {
    tsField.value = Date.now().toString();
  }
  var pageField = document.querySelector('input[name="_page"]');
  if (pageField) {
    pageField.value = window.location.pathname || '/';
  }

  /* -----------------------------------------
     CONTACT FORM — AJAX SUBMISSION
     Posts form data via fetch, shows inline
     success/error message, no page reload.
     ----------------------------------------- */
  var contactForm = document.querySelector('.form[method="POST"]');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = contactForm.querySelector('[type="submit"]');
      var originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending\u2026';

      var formData = new FormData(contactForm);

      fetch(contactForm.action, {
        method: 'POST',
        body: formData
      })
        .then(function (response) {
          if (!response.ok) throw new Error('Network response was not ok');
          contactForm.innerHTML =
            '<div class="form__success">' +
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>' +
            '<h3>Message Sent</h3>' +
            '<p>Thank you for getting in touch. We\'ll get back to you soon.</p>' +
            '</div>';
        })
        .catch(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
          // Show error if not already present
          if (!contactForm.querySelector('.form__error')) {
            var err = document.createElement('p');
            err.className = 'form__error';
            err.textContent = 'Something went wrong. Please try again or email me directly.';
            submitBtn.parentNode.insertBefore(err, submitBtn);
          }
        });
    });
  }

  /* -----------------------------------------
     SCROLL REVEAL
     Fade-up sections as they enter the viewport.
     Add class="reveal" to any section element.
     ----------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    // v1.7.26 hooks: a site can start the reveal sooner (theme.css :root
    // --reveal-root-margin: 0px; --reveal-threshold: 0) so a tall section at the
    // bottom edge of the first screen is not shown as an empty band
    // (woodlandscounselling.co.uk: her original shows it straight away).
    var rootCss = getComputedStyle(document.documentElement);
    // v1.7.29: the default margin now reaches far ABOVE the viewport, so a block
    // the page jumps past (a deep link, an in-page anchor, a restored scroll
    // position) counts as seen and is revealed, instead of sitting blank until
    // someone scrolls back up to it. The bottom edge (-10%) is unchanged.
    var revealMargin = rootCss.getPropertyValue('--reveal-root-margin').trim() || '99999px 0px -10% 0px';
    var revealThreshold = parseFloat(rootCss.getPropertyValue('--reveal-threshold'));
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: isNaN(revealThreshold) ? 0.08 : revealThreshold,
      rootMargin: revealMargin
    });

    // Observe every reveal element. IntersectionObserver evaluates against the
    // real, post-layout geometry on its first async callback, so elements that
    // are genuinely in the initial viewport reveal right away while below-the-
    // fold elements wait until they are scrolled into view.
    //
    // IMPORTANT: do NOT pre-reveal with a synchronous getBoundingClientRect()
    // loop at script-execution time. main.js runs before images finish loading;
    // if an image hasn't reserved its height yet the document is collapsed, so
    // below-the-fold sections measure as "in viewport" and get revealed at once
    // — that is the bug where the whole page animates in on load and nothing
    // animates on scroll. Letting the observer do the work avoids it entirely.
    revealEls.forEach(function (el) { revealObserver.observe(el); });

    // Safety net (after full load): reveal anything still hidden that sits in
    // the initial viewport, so above-the-fold content can never get stuck.
    // Guarded to the top of the viewport so it never reveals below-fold blocks.
    window.addEventListener('load', function () {
      requestAnimationFrame(function () {
        var vh = window.innerHeight;
        revealEls.forEach(function (el) {
          if (el.classList.contains('reveal--visible')) return;
          var r = el.getBoundingClientRect();
          if (r.top < vh * 0.85 && r.bottom > 0) {
            el.classList.add('reveal--visible');
          }
        });
      });
    });
  } else {
    // Fallback: show everything immediately if no IntersectionObserver
    revealEls.forEach(function (el) {
      el.classList.add('reveal--visible');
    });
  }

  /* -----------------------------------------
     STAT COUNTER ANIMATION
     Counts up from 0 to data-target on .stat__number when in view.
     Markup: <div class="stat__number" data-target="49" data-suffix="+">0</div>
     Honours prefers-reduced-motion (just shows the final number).
     ----------------------------------------- */
  var statNums = document.querySelectorAll('.stat__number[data-target]');
  if (statNums.length) {
    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function runStatCounter(el) {
      var target = parseInt(el.getAttribute('data-target'), 10);
      var suffix = el.getAttribute('data-suffix') || '';
      if (isNaN(target)) return;
      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }
      var duration = 1400;
      var start = performance.now();
      function step(now) {
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      }
      requestAnimationFrame(step);
    }
    if ('IntersectionObserver' in window) {
      var statObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runStatCounter(entry.target);
            statObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      statNums.forEach(function (el) { statObserver.observe(el); });
    } else {
      // Fallback: just show the final number
      statNums.forEach(function (el) {
        el.textContent = el.getAttribute('data-target') + (el.getAttribute('data-suffix') || '');
      });
    }
  }

  /* -----------------------------------------
     HERO HEADING WORD-BY-WORD BLUR-FADE
     Opt-in via .hero__heading--animate. Splits the heading into
     <span class="word"> spans with staggered animation-delay.
     Triggered by adding .anim-in (we add it on next paint).
     Honours prefers-reduced-motion.
     ----------------------------------------- */
  var animatedHeading = document.querySelector('.hero__heading--animate');
  if (animatedHeading) {
    var prefersReducedMotionH = !!animatedHeading.closest('[data-motion="off"]') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (prefersReducedMotionH) {
      // Skip animation — just make sure the heading is visible
      animatedHeading.classList.add('anim-in');
    } else {
      // Walk text nodes, split on whitespace, wrap each word in a span
      var walker = document.createTreeWalker(animatedHeading, NodeFilter.SHOW_TEXT, null);
      var textNodes = [];
      var n; while ((n = walker.nextNode())) textNodes.push(n);
      var idx = 0;
      textNodes.forEach(function (tn) {
        if (!tn.textContent.trim()) return;
        var parts = tn.textContent.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (p) {
          if (!p) return;
          if (!p.trim()) { frag.appendChild(document.createTextNode(p)); return; }
          var s = document.createElement('span');
          s.className = 'word';
          s.style.animationDelay = (idx * 0.07) + 's';
          s.textContent = p;
          frag.appendChild(s);
          idx++;
        });
        tn.parentNode.replaceChild(frag, tn);
      });
      // Trigger after a short delay (rAF can be unreliable in headless previews)
      setTimeout(function () {
        animatedHeading.classList.add('anim-in');
        var hero = animatedHeading.closest('.hero');
        if (hero) hero.classList.add('hero--animated-ready');
      }, 50);
    }
  }

  /* -----------------------------------------
     TESTIMONIAL CAROUSEL
     Auto-rotating testimonials with dot nav.
     ----------------------------------------- */
  var carousel = document.querySelector('.testimonial-carousel');
  if (carousel) {
    var slides = carousel.querySelectorAll('.testimonial');
    var dotsContainer = carousel.querySelector('.testimonial-carousel__nav');
    var dots = dotsContainer ? dotsContainer.querySelectorAll('.testimonial-carousel__dot') : [];
    var currentSlide = 0;
    var autoplayTimer = null;

    function showSlide(index) {
      slides.forEach(function (s, i) {
        s.classList.toggle('testimonial--active', i === index);
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('testimonial-carousel__dot--active', i === index);
      });
      currentSlide = index;
    }

    function nextSlide() {
      showSlide((currentSlide + 1) % slides.length);
    }

    function startAutoplay() {
      autoplayTimer = setInterval(nextSlide, 6000);
    }

    function resetAutoplay() {
      clearInterval(autoplayTimer);
      startAutoplay();
    }

    // Dot click handlers
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        showSlide(i);
        resetAutoplay();
      });
    });

    // Initial state and autoplay
    if (slides.length > 1) {
      showSlide(0);
      startAutoplay();
    }
  }

  /* -----------------------------------------
     SIDEBAR NAV (auto-generated, sticky)
     Container: #services-sidebar
     Tracks sections via IntersectionObserver.
     Configurable via data attributes on container:
       data-sidebar-target  — CSS selector for sections (default: '[id^="service-"]')
       data-sidebar-heading — heading text (default: 'Services')
       data-sidebar-cta-1   — "Label|href" for primary CTA (default: 'Book a Session|contact.html')
       data-sidebar-cta-2   — "Label|href" for secondary CTA (omit to hide)
     ----------------------------------------- */
  var servicesSidebar = document.getElementById('services-sidebar');
  if (servicesSidebar) {
    var targetSel = servicesSidebar.getAttribute('data-sidebar-target') || '[id^="service-"]';
    var headingText = servicesSidebar.getAttribute('data-sidebar-heading') || 'Services';
    var cta1 = servicesSidebar.getAttribute('data-sidebar-cta-1') || 'Book a Session|contact.html';
    var cta2 = servicesSidebar.getAttribute('data-sidebar-cta-2');
    var serviceSections = document.querySelectorAll(targetSel);
    if (serviceSections.length) {
      var sidebarNav = document.createElement('nav');
      sidebarNav.className = 'services-sidebar__nav';
      var sidebarHeading = document.createElement('p');
      sidebarHeading.className = 'services-sidebar__heading';
      sidebarHeading.textContent = headingText;
      sidebarNav.appendChild(sidebarHeading);

      serviceSections.forEach(function (section) {
        var h2 = section.querySelector('h2');
        if (!h2) return;
        var link = document.createElement('a');
        link.href = '#' + section.id;
        link.className = 'services-sidebar__link';
        link.textContent = h2.textContent;
        sidebarNav.appendChild(link);
      });

      servicesSidebar.appendChild(sidebarNav);

      // CTA buttons (configurable)
      if (cta1) {
        var parts1 = cta1.split('|');
        var bookBtn = document.createElement('a');
        bookBtn.href = parts1[1] || 'contact.html';
        bookBtn.className = 'btn btn--primary services-sidebar__btn';
        bookBtn.textContent = parts1[0] || 'Book a Session';
        servicesSidebar.appendChild(bookBtn);
      }

      if (cta2) {
        var parts2 = cta2.split('|');
        var priceBtn = document.createElement('a');
        priceBtn.href = parts2[1] || 'pricing.html';
        priceBtn.className = 'btn btn--secondary services-sidebar__btn';
        priceBtn.textContent = parts2[0] || 'View Pricing';
        servicesSidebar.appendChild(priceBtn);
      }

      // Active link tracking via IntersectionObserver
      var sidebarLinks = servicesSidebar.querySelectorAll('.services-sidebar__link');
      var sidebarObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            sidebarLinks.forEach(function (l) { l.classList.remove('services-sidebar__link--active'); });
            var active = servicesSidebar.querySelector('.services-sidebar__link[href="#' + entry.target.id + '"]');
            if (active) active.classList.add('services-sidebar__link--active');
          }
        });
      }, { threshold: 0.3, rootMargin: '-80px 0px -40% 0px' });
      serviceSections.forEach(function (s) { sidebarObserver.observe(s); });
    }
  }

  /* -----------------------------------------
     COOKIE NOTICE
     Shown until someone presses its button. That choice is kept in
     localStorage, which is what cookies-policy.html tells visitors.
     ----------------------------------------- */
  var cookieBanner = document.querySelector('.cookie-banner');
  if (cookieBanner) {
    var consent = localStorage.getItem('cookie_consent');
    if (!consent) {
      cookieBanner.classList.add('cookie-banner--visible');
    }

    var acceptBtn = cookieBanner.querySelector('.cookie-banner__accept');
    if (acceptBtn) {
      acceptBtn.addEventListener('click', function () {
        localStorage.setItem('cookie_consent', 'accepted');
        cookieBanner.classList.remove('cookie-banner--visible');
      });
    }

    var declineBtn = cookieBanner.querySelector('.cookie-banner__decline');
    if (declineBtn) {
      declineBtn.addEventListener('click', function () {
        localStorage.setItem('cookie_consent', 'declined');
        cookieBanner.classList.remove('cookie-banner--visible');
      });
    }
  }

  /* -----------------------------------------
     PARALLAX HERO
     Applies to .hero--parallax: background drifts
     up at 40% scroll speed, content fades out.
  ----------------------------------------- */
  var parallaxHero = document.querySelector('.hero--parallax');
  if (parallaxHero) {
    var parallaxContent = parallaxHero.querySelector('.hero__content');
    var heroHeight = parallaxHero.offsetHeight;
    var ticking = false;

    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          var scrollY = window.scrollY || window.pageYOffset;
          heroHeight = parallaxHero.offsetHeight;
          if (scrollY <= heroHeight) {
            parallaxHero.style.backgroundPositionY = 'calc(50% + ' + (scrollY * 0.4) + 'px)';
            if (parallaxContent) {
              parallaxContent.style.transform = 'translateY(-' + (scrollY * 0.25) + 'px)';
              parallaxContent.style.opacity = Math.max(1 - scrollY / (heroHeight * 0.7), 0);
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* -----------------------------------------
     v1.7.29 MOTION SET
     Hero entrance, auto reveal, image wipes, line drawing
     and the scroll-linked quote (CSS: "v1.7.29 - MOTION SET").

     One rule runs through all of it: an element is only
     "armed" (put into its hidden start state) while it is
     still BELOW the fold. Nothing on screen is ever hidden
     and then shown, and if this script never runs every
     element stays visible. All of it is skipped under
     prefers-reduced-motion.
     ----------------------------------------- */
  var motionReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Auto mode stays off on a services page: its sidebar deep-links into the
  // layout, and that page must never start with anything hidden.
  var motionAuto = document.documentElement.getAttribute('data-motion') === 'auto' &&
    !document.querySelector('main .services-layout');
  var motionOK = !motionReduced && 'IntersectionObserver' in window;

  function motionEach(list, fn) { Array.prototype.forEach.call(list, fn); }
  function motionBelowFold(el) { return el.getBoundingClientRect().top > window.innerHeight; }
  // data-motion="off" on anything around an element (or on <html>) keeps all of it still. The WordPress
  // theme prints it on <html> for anyone who can edit the page, so no word is ever split while it is edited.
  function motionOff(el) { return !!el.closest('[data-motion="off"]'); }

  // Wrap every word of an element's text in a span (or a span in a span).
  // Returns the outer spans in reading order. Markup inside the element
  // (a .heading-accent span, a <br>) is kept as it is.
  function motionSplitWords(root, outerClass, innerClass) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var node; while ((node = walker.nextNode())) nodes.push(node);
    var out = [];
    nodes.forEach(function (tn) {
      if (!tn.textContent.trim()) return;
      var frag = document.createDocumentFragment();
      tn.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
        var outer = document.createElement('span');
        outer.className = outerClass;
        if (innerClass) {
          var inner = document.createElement('span');
          inner.className = innerClass;
          inner.textContent = part;
          outer.appendChild(inner);
        } else {
          outer.textContent = part;
        }
        frag.appendChild(outer);
        out.push(outer);
      });
      tn.parentNode.replaceChild(frag, tn);
    });
    return out;
  }

  /* Hero entrance: the heading's words rise line by line. The rest of the
     entrance is CSS only (.hero--entrance). */
  var riseHeading = document.querySelector('.hero--entrance .hero__heading');
  if (riseHeading && !motionReduced && !motionOff(riseHeading) && !riseHeading.classList.contains('hero__heading--animate')) {
    var riseWords = motionSplitWords(riseHeading, 'rise', 'rise__in');
    var riseLineTop = null;
    var riseLine = -1;
    var riseInLine = 0;
    riseWords.forEach(function (word) {
      var top = word.getBoundingClientRect().top;
      if (riseLineTop === null || Math.abs(top - riseLineTop) > 4) {
        riseLine++;
        riseInLine = 0;
        riseLineTop = top;
      }
      word.firstChild.style.animationDelay = (0.15 + riseLine * 0.12 + riseInLine * 0.03).toFixed(2) + 's';
      riseInLine++;
    });
    riseHeading.classList.add('is-split');
  }

  /* Auto reveal, image wipes and line drawing share one observer. */
  if (motionOK) {
    var motionTargets = [];

    if (motionAuto) {
      motionEach(document.querySelectorAll('main > section'), function (el) {
        var cl = el.classList;
        if (cl.contains('reveal') || cl.contains('hero') || cl.contains('page-header') || cl.contains('service-section')) return;
        if (motionOff(el)) return;
        // A nested .reveal already animates itself; the services layout is
        // deep-linked by its sidebar and must never start hidden.
        if (el.querySelector('.reveal, .services-sidebar, .service-section')) return;
        if (!motionBelowFold(el)) return;
        cl.add('reveal', 'reveal--auto');
        motionTargets.push(el);
      });
    }

    var wipeSelector = '.img-reveal' + (motionAuto ? ', main img.split__image, main .arch-media__img' : '');
    motionEach(document.querySelectorAll(wipeSelector), function (el) {
      if (el.closest('.hero') || motionOff(el) || !motionBelowFold(el)) return;
      el.classList.add('img-reveal--armed');
      motionTargets.push(el);
    });

    motionEach(document.querySelectorAll('svg.draw-in'), function (svg) {
      if (motionOff(svg) || !motionBelowFold(svg)) return;
      motionEach(svg.querySelectorAll('path, line, polyline, polygon, circle, ellipse, rect'), function (shape) {
        if (shape.classList.contains('draw-in__fill')) return;
        shape.setAttribute('pathLength', '1');
        shape.classList.add('draw-in__stroke');
      });
      svg.classList.add('draw-in--armed');
      motionTargets.push(svg);
    });

    if (motionTargets.length) {
      var motionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var target = entry.target;
          target.classList.add(target.classList.contains('reveal--auto') ? 'reveal--visible' : 'is-inview');
          motionObserver.unobserve(target);
        });
        // The root reaches far above the viewport, so anything the page has
        // jumped past (a deep link, a restored scroll position) counts as seen.
      }, { threshold: 0, rootMargin: '99999px 0px -12% 0px' });
      motionTargets.forEach(function (el) { motionObserver.observe(el); });
    }
  }

  /* Scroll-linked quote: the words of a .blockquote--scrub light up in
     order as the quote travels from the lower part of the screen to the
     middle. The start and end points are pulled in when the page cannot
     scroll that far, so a quote at the very top or bottom of a page still
     runs from fully dim to fully lit. */
  var scrubTexts = Array.prototype.filter.call(document.querySelectorAll('.blockquote--scrub .blockquote__text'), function (el) { return !motionOff(el); });
  if (scrubTexts.length && !motionReduced) {
    var scrubs = [];
    motionEach(scrubTexts, function (el) {
      scrubs.push({ el: el, words: motionSplitWords(el, 'w', null), lit: -1 });
    });
    var scrubTicking = false;
    var scrubUpdate = function () {
      scrubTicking = false;
      var vh = window.innerHeight;
      var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      var maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      scrubs.forEach(function (s) {
        var r = s.el.getBoundingClientRect();
        var startTop = Math.min(vh * 0.85, r.top + scrollY);
        var endTop = Math.max(vh * 0.45 - r.height, r.top - (maxScroll - scrollY));
        var progress = startTop > endTop ? (startTop - r.top) / (startTop - endTop) : 1;
        var count = Math.max(0, Math.min(s.words.length, Math.ceil(progress * s.words.length)));
        if (count === s.lit) return;
        for (var i = 0; i < s.words.length; i++) {
          if (i < count) s.words[i].classList.add('is-lit');
          else s.words[i].classList.remove('is-lit');
        }
        s.lit = count;
      });
    };
    var scrubRequest = function () {
      if (scrubTicking) return;
      scrubTicking = true;
      window.requestAnimationFrame(scrubUpdate);
    };
    window.addEventListener('scroll', scrubRequest, { passive: true });
    window.addEventListener('resize', scrubRequest);
    window.addEventListener('load', scrubRequest);
    scrubUpdate();
  }

  /* -----------------------------------------
     BLOG POST: MORE POSTS AND PREVIOUS / NEXT (v1.7.32)
     A post's .post-list[data-from="blog"] and .blog-post__nav[data-from="blog"]
     are rebuilt from ../blog.html, so every post stays current when a post is
     added or removed in the editor, with no other post file rewritten. The
     list shows the newest posts except this one (data-count, default 3). If
     blog.html cannot be read, whatever the page already holds stays.
     ----------------------------------------- */
  var morePosts = document.querySelector('.post-list[data-from="blog"]');
  var postNav = document.querySelector('.blog-post__nav[data-from="blog"]');

  if ((morePosts || postNav) && window.fetch && window.DOMParser) {
    var bare = function (u) {
      return (u || '').split(/[?#]/)[0].replace(/^.*\//, '').replace(/\.html$/, '');
    };
    var here = bare(location.pathname);
    var fromRoot = function (src) {
      return /^(https?:)?\/\//.test(src) || src.charAt(0) === '/' ? src : '../' + src;
    };
    var el = function (tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      return n;
    };

    fetch('../blog.html', { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('blog.html ' + r.status);
        return r.text();
      })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var posts = [];
        Array.prototype.forEach.call(doc.querySelectorAll('.blog-card'), function (card) {
          var a = card.querySelector('.blog-card__title a');
          if (!a) return;
          var img = card.querySelector('img');
          var ex = card.querySelector('.blog-card__excerpt');
          posts.push({
            href: (a.getAttribute('href') || '').replace(/^blog\//, ''),
            title: a.textContent.trim(),
            img: img ? img.getAttribute('src') || '' : '',
            alt: img ? img.getAttribute('alt') || '' : '',
            excerpt: ex ? ex.textContent.trim() : ''
          });
        });
        if (!posts.length) return;
        var at = -1;
        posts.forEach(function (p, k) { if (bare(p.href) === here) at = k; });

        if (morePosts) {
          var max = parseInt(morePosts.getAttribute('data-count'), 10) || 3;
          var items = posts.filter(function (p, k) { return k !== at; }).slice(0, max);
          if (items.length) {
            morePosts.innerHTML = '';
            items.forEach(function (p) {
              var li = el('li');
              var link = el('a', 'post-list__item');
              link.href = p.href;
              if (p.img) {
                var im = el('img', 'post-list__image');
                im.src = fromRoot(p.img);
                im.alt = p.alt;
                im.loading = 'lazy';
                im.width = 96;
                im.height = 72;
                link.appendChild(im);
              }
              var words = el('span');
              words.appendChild(el('span', 'post-list__title', p.title));
              if (p.excerpt) words.appendChild(el('span', 'post-list__excerpt', p.excerpt));
              link.appendChild(words);
              li.appendChild(link);
              morePosts.appendChild(li);
            });
          }
        }

        if (postNav && at >= 0) {
          var older = posts[at + 1];
          var newer = posts[at - 1];
          postNav.innerHTML = '';
          [[older, 'Previous', '', 'prev'], [newer, 'Next', ' blog-post__nav-link--next', 'next']].forEach(function (s) {
            if (!s[0]) return;
            var link = el('a', 'blog-post__nav-link' + s[2]);
            link.href = s[0].href;
            link.rel = s[3];
            link.appendChild(el('span', 'blog-post__nav-label', s[1]));
            link.appendChild(el('span', 'blog-post__nav-title', s[0].title));
            postNav.appendChild(link);
          });
        }
        if (postNav) postNav.style.display = postNav.querySelector('a') ? '' : 'none';
      })
      .catch(function () {});
  }

})();
