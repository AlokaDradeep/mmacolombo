(function ($) {
    "use strict";

    function hideSpinner() {
        window.setTimeout(function () {
            var spinner = $('#spinner');
            if (spinner.length && !spinner.hasClass('home-intro')) {
                spinner.removeClass('show');
            }
        }, 1);
    }

    function initWow() {
        if (typeof WOW === 'function') {
            new WOW().init();
        }
    }

    function initStickyNavbar() {
        $(window).on('scroll', function () {
            if ($(this).scrollTop() > 45) {
                $('.navbar').addClass('sticky-top shadow-sm');
            } else {
                $('.navbar').removeClass('sticky-top shadow-sm');
            }
        });
    }

    function initSiteNavigation() {
        var currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
        var classPages = ['nugegoda.html', 'wattala.html', 'gallery.html'];
        var mobileNavScrollY = 0;

        if (!$('.mobile-nav-backdrop').length) {
            $('<div class="mobile-nav-backdrop" aria-hidden="true"></div>').appendTo('body');
        }

        function lockMobilePageScroll() {
            mobileNavScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
            $('html, body').addClass('mobile-nav-open');
            $('body').css({
                position: 'fixed',
                top: -mobileNavScrollY + 'px',
                left: 0,
                right: 0,
                width: '100%'
            });
        }

        function unlockMobilePageScroll() {
            if (!$('body').hasClass('mobile-nav-open')) {
                return;
            }

            $('html, body').removeClass('mobile-nav-open');
            $('body').css({
                position: '',
                top: '',
                left: '',
                right: '',
                width: ''
            });
            window.scrollTo(0, mobileNavScrollY);
        }

        $('.navbar-toggler').attr({
            'aria-label': 'Toggle navigation',
            'aria-controls': 'navbarCollapse',
            'aria-expanded': 'false'
        });

        $('.navbar .nav-link, .navbar .dropdown-item').each(function () {
                var href = (($(this).attr('href') || '').split('#')[0].split('/').pop() || 'index.html').toLowerCase();
            if (href === currentPage) {
                $(this).addClass('active').attr('aria-current', 'page');
            } else if (href && href !== '#') {
                $(this).removeClass('active').removeAttr('aria-current');
            }
        });

        if (classPages.indexOf(currentPage) !== -1) {
            $('.navbar .dropdown > .nav-link').addClass('active');
        }

        var menu = document.getElementById('navbarCollapse');
        var menuToggle = document.querySelector('[data-bs-target="#navbarCollapse"]');
        var mobileLayout = window.matchMedia('(max-width: 991.98px)');

        document.addEventListener('click', function (event) {
            if (!mobileLayout.matches || !menu.classList.contains('show') ||
                menu.contains(event.target) || menuToggle.contains(event.target)) return;

            // Dismiss the menu before the tap can activate the page behind it.
            event.preventDefault();
            event.stopPropagation();
            if (menu.contains(document.activeElement)) {
                menuToggle.focus({ preventScroll: true });
            }
            window.bootstrap.Collapse.getInstance(menu).hide();
        }, true);

        $(menu)
            .on('show.bs.collapse', function () {
                lockMobilePageScroll();
                $('.navbar-toggler').attr('aria-expanded', 'true');
            })
            .on('hidden.bs.collapse', function () {
                unlockMobilePageScroll();
                $('.navbar-toggler').attr('aria-expanded', 'false');
            });

    }

    function initCarousel(selector, options) {
        if ($.fn.owlCarousel) {
            $(selector).owlCarousel(options);
        }
    }

    function initCounterUp() {
        if ($.fn.counterUp) {
            $('[data-toggle="counter-up"]').counterUp({ delay: 10, time: 2000 });
        }
    }

    hideSpinner();
    initWow();
    initStickyNavbar();
    initSiteNavigation();
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    initCarousel('.header-carousel', {
        rtl: false,
        items: 1,
        margin: 0,
        stagePadding: 0,
        autoplay: !reducedMotion.matches && !document.documentElement.classList.contains('intro-active'),
        autoplayTimeout: 2000,
        autoplayHoverPause: true,
        smartSpeed: reducedMotion.matches ? 0 : 900,
        mouseDrag: true,
        touchDrag: true,
        pullDrag: true,
        dots: true,
        loop: true,
        nav: true,
        navText: [
            '<i class="bi bi-arrow-left"></i>',
            '<i class="bi bi-arrow-right"></i>'
        ],
        responsive: {
            0: {
                autoplay: !reducedMotion.matches && !document.documentElement.classList.contains('intro-active'),
                loop: true,
                nav: false
            },
            768: {
                autoplay: !reducedMotion.matches && !document.documentElement.classList.contains('intro-active'),
                loop: true,
                nav: true
            }
        }
    });
    var heroCarousel = $('.header-carousel');
    var motionToggle = $('.carousel-motion-toggle');
    var paused = reducedMotion.matches;

    function updateHeroPlayback() {
        var introActive = document.documentElement.classList.contains('intro-active');
        heroCarousel.trigger(paused || introActive ? 'stop.owl.autoplay' : 'play.owl.autoplay', [2000]);
        motionToggle.text(paused ? 'Play' : 'Pause')
            .attr('aria-label', paused ? 'Play slideshow' : 'Pause slideshow')
            .attr('aria-pressed', String(paused));
    }

    motionToggle.on('click', function () {
        paused = !paused;
        updateHeroPlayback();
    });
    document.addEventListener('homeintro:end', updateHeroPlayback);
    heroCarousel.on('focusin', function () { heroCarousel.trigger('stop.owl.autoplay'); });
    heroCarousel.on('focusout', function () {
        window.setTimeout(function () {
            if (!heroCarousel[0].contains(document.activeElement)) updateHeroPlayback();
        }, 0);
    });
    $(document).on('visibilitychange', function () {
        if (!document.hidden && !paused) {
            heroCarousel.trigger('stop.owl.autoplay');
            updateHeroPlayback();
        }
    });
    reducedMotion.addEventListener('change', function () {
        paused = reducedMotion.matches;
        updateHeroPlayback();
    });
    updateHeroPlayback();

    initCarousel('.blog-carousel', {
        autoplay: true,
        smartSpeed: 1500,
        center: false,
        dots: false,
        loop: true,
        margin: 25,
        nav: true,
        navText: [
            '<i class="fa fa-angle-right"></i>',
            '<i class="fa fa-angle-left"></i>'
        ],
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            576: { items: 1 },
            768: { items: 2 },
            992: { items: 2 },
            1200: { items: 3 }
        }
    });
    initCarousel('.testimonial-carousel', {
        autoplay: true,
        smartSpeed: 1500,
        center: false,
        dots: true,
        loop: true,
        margin: 25,
        nav: true,
        navText: [
            '<i class="fa fa-angle-right"></i>',
            '<i class="fa fa-angle-left"></i>'
        ],
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            576: { items: 1 },
            768: { items: 2 },
            992: { items: 2 },
            1200: { items: 3 }
        }
    });
    initCounterUp();
})(jQuery);
