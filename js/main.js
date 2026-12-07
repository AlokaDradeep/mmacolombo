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
        autoplay: false,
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
                loop: true,
                nav: false
            },
            768: {
                loop: true,
                nav: true
            }
        }
    });
    var heroCarousel = $('.header-carousel');
    var heroAutoplayTimer;
    var heroHovered = false;

    function updateHeroPlayback() {
        window.clearTimeout(heroAutoplayTimer);
        if (!heroCarousel.length || reducedMotion.matches || document.hidden || heroHovered ||
            document.documentElement.classList.contains('intro-active') ||
            heroCarousel[0].querySelector(':focus-visible')) return;

        heroAutoplayTimer = window.setTimeout(function () {
            heroCarousel.trigger('next.owl.carousel');
            updateHeroPlayback();
        }, 2000);
    }

    heroCarousel.on('pointerenter pointerleave', function (event) {
        if (event.originalEvent.pointerType !== 'mouse') return;
        heroHovered = event.type === 'pointerenter';
        updateHeroPlayback();
    });
    heroCarousel.on('focusin dragged.owl.carousel', updateHeroPlayback);
    heroCarousel.on('drag.owl.carousel', function () { window.clearTimeout(heroAutoplayTimer); });
    heroCarousel.on('focusout', function () { window.setTimeout(updateHeroPlayback, 0); });
    document.addEventListener('homeintro:end', updateHeroPlayback);
    document.addEventListener('visibilitychange', updateHeroPlayback);
    reducedMotion.addEventListener('change', updateHeroPlayback);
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
