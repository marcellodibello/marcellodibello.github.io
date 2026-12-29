$(document).ready(function () {

	var FADE = 250;   // landing page fading out, in milliseconds
	var APPEAR = 350; // Research or Teaching fading in, in milliseconds
	var SLIDE = 700;  // descriptions opening and closing, in milliseconds
	var GLIDE = 1000; // page moving to the opened title, in milliseconds

	// No motion for visitors who ask their device to reduce it
	if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		$.fx.off = true;
		FADE = 0;
	}


	/* ---------- Landing page, Research and Teaching ---------- */

	var fading;

	// Show the view named in the address: #research, #teaching or the landing page
	function showView() {
		$('html, body').stop(true);
		var view = location.hash.slice(1);
		var inside = view === 'research' || view === 'teaching';

		clearTimeout(fading);
		$('#landing').removeClass('animated fadeOut quarter-second').toggle(!inside);
		$('.top-nav, #content').toggle(inside);
		showSection($('#research'), view === 'research');
		showSection($('#teaching'), view === 'teaching');
		$('.research-btn-top').toggleClass('clicked', view === 'research');
		$('.teaching-btn-top').toggleClass('clicked', view === 'teaching');
		toTop();
	}

	// Show or hide Research or Teaching; a section that was hidden fades in gently
	function showSection(section, show) {
		var fadeIn = show && !section.is(':visible');
		section.stop(true).css('opacity', '').toggle(show);
		if (fadeIn) {
			section.css('opacity', 0).animate({ opacity: 1 }, APPEAR, function () {
				$(this).css('opacity', '');
			});
		}
	}

	// Start each view at the top, after the browser has done its own scrolling
	function toTop() {
		window.scrollTo(0, 0);
		setTimeout(function () { window.scrollTo(0, 0); }, 50);
	}

	// Record the view in the address, so direct links and the Back button work
	function goTo(hash) {
		if (location.hash !== hash) {
			history.pushState(null, '', hash || location.pathname + location.search);
		}
	}

	// Let visitors open a link in a new tab or window as usual
	function opensNewTab(e) {
		return e.metaKey || e.ctrlKey || e.shiftKey;
	}

	// Buttons on the landing page: fade out, then show the view
	$('.research-btn-intro, .teaching-btn-intro').click(function (e) {
		if (opensNewTab(e)) { return; }
		goTo($(this).attr('href'));
		$('#landing').addClass('animated fadeOut quarter-second');
		clearTimeout(fading);
		fading = setTimeout(showView, FADE);
		return false;
	});

	// Links in the top menu
	$('.research-btn-top, .teaching-btn-top').click(function (e) {
		if (opensNewTab(e)) { return; }
		goTo($(this).attr('href'));
		showView();
		return false;
	});

	// Name in the top menu: back to the landing page
	$('.home').click(function (e) {
		if (opensNewTab(e)) { return; }
		goTo('');
		showView();
		return false;
	});

	// Back and Forward buttons, and direct links
	history.scrollRestoration = 'manual';
	$(window).on('popstate', showView);
	if (location.hash) {
		showView();
		$(window).on('load', toTop);
	}


	/* ---------- Recent, on the landing page ---------- */

	// Lists the newest papers and courses marked with data-recent="YYYY-MM" in index.html.
	// With nothing recent to show, the landing page simply has no Recent column.
	function showRecent() {
		var MAX = 3;      // how many items to show at most
		var MONTHS = 12;  // how long an item stays, counted from its date

		var now = new Date();
		var items = [];
		$('#research li[data-recent], #teaching li[data-recent]').each(function () {
			var date = $(this).attr('data-recent').split('-');
			var age = (now.getFullYear() - date[0]) * 12 + (now.getMonth() + 1 - date[1]);
			if (age <= MONTHS) { items.push({ entry: $(this), age: age, place: items.length }); }
		});

		// Keep the newest ones, then show them in the same order as on the page
		items.sort(function (a, b) { return a.age - b.age || a.place - b.place; });
		items = items.slice(0, MAX);
		items.sort(function (a, b) { return a.place - b.place; });
		if (!items.length) { return; }

		var box = $('<div class="recent"><h2>Recent</h2></div>');
		$.each(items, function (i, item) {
			var title = item.entry.children('a.show-content').clone().children('.open').remove().end().text();
			var link = item.entry.find('a.download').first().attr('href');
			$('<p></p>')
				.append($('<a class="new-tab"></a>').attr('href', link).text($.trim(title)))
				.append($('<span class="note"></span>').text(item.entry.attr('data-note') || ''))
				.appendTo(box);
		});
		$('#landing').addClass('with-recent').find('.intro').append(box);
	}
	showRecent();


	/* ---------- Top menu: stands out once the page is scrolled ---------- */

	function markScrolled() {
		$('.top-nav').toggleClass('scrolled', $(window).scrollTop() > 5);
	}
	$(window).on('scroll', markScrolled);
	markScrolled();


	/* ---------- PDFs, the CV and other websites open in a new tab ---------- */

	$('a.download, a.cv, a.new-tab').attr({ target: '_blank', rel: 'noopener', title: 'Opens in a new tab' });


	/* ---------- Descriptions of papers and courses ---------- */

	$('a.show-content').attr({ 'role': 'button', 'aria-expanded': 'false' }).click(function () {
		var open = !$(this).hasClass('clicked');
		$(this).toggleClass('clicked', open).attr('aria-expanded', open);
		$(this).find('.open').toggleClass('close', !open);
		$(this).next('.content-panel').stop(true).animate({
			height: 'toggle',
			paddingTop: 'toggle',
			paddingBottom: 'toggle',
			opacity: 'toggle'
		}, SLIDE, function () {
			// Clear the fixed height, so the text can reflow if the window changes
			$(this).css({ height: '', paddingTop: '', paddingBottom: '', opacity: '', overflow: '' });
		});

		// Glide until the opened title sits just below the menu
		$('html, body').stop(true);
		if (open) {
			$('html, body').animate({ scrollTop: $(this).offset().top - 100 }, GLIDE);
		}
		return false;
	});

	// Never fight the visitor: scrolling by hand stops the glide
	$(window).on('wheel touchstart mousedown keydown', function () {
		$('html, body').stop(true);
	});

});
