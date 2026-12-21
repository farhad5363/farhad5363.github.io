/**
 * Luton Offices: cinematic motion layer.
 * Letterbox open (first visit), word-by-word headline reveal (hero and dark-
 * section headlines), one light sweep, scroll reveals, essentials marquee (with
 * a pause button), header state and a scroll-progress line. Photo parallax and
 * the scrubbed scenes live in cinema.js.
 *
 * Rules: text is never changed (words are only wrapped in spans, and split
 * headings get their original markup back once the entrance ends), nothing is
 * hidden without JS, and everything decorative is skipped when the visitor
 * prefers reduced motion. Blocks that use the Blocks Animation plugin
 * (class "animated") are left to the plugin.
 */
( function () {
	'use strict';

	var doc = document.documentElement;
	var body = document.body;
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var $$ = function ( sel, root ) { return Array.prototype.slice.call( ( root || document ).querySelectorAll( sel ) ); };
	window.loReady = true;

	function deco( cls, parent ) {
		var el = document.createElement( 'div' );
		el.className = cls;
		el.setAttribute( 'aria-hidden', 'true' );
		parent.appendChild( el );
		return el;
	}

	/* ---------- Header state + progress line ---------- */
	var progress = deco( 'lo-progress', body );

	/* Photo parallax (--lo-par) is a ScrollTrigger scene in cinema.js: it reads no layout while scrolling. */

	// Page height is measured on resize, not on every scroll frame.
	var max = 0;
	function measure() { max = doc.scrollHeight - window.innerHeight; }
	measure();
	window.addEventListener( 'resize', measure, { passive: true } );
	window.addEventListener( 'load', measure );
	if ( 'ResizeObserver' in window ) new ResizeObserver( measure ).observe( body );

	var ticking = false;
	function onScroll() {
		var y = window.scrollY;
		body.classList.toggle( 'lo-scrolled', y > 40 );
		progress.style.setProperty( '--lo-progress', max > 0 ? Math.min( 1, y / max ) : 0 );
		ticking = false;
	}
	window.addEventListener( 'scroll', function () {
		if ( ! ticking ) { window.requestAnimationFrame( onScroll ); ticking = true; }
	}, { passive: true } );

	/* ---------- Optical punctuation: Plus Jakarta Sans sets "." and "," wide at display sizes ---------- */
	function tightenPunct( root ) {
		( function walk( node ) {
			Array.prototype.slice.call( node.childNodes ).forEach( function ( child ) {
				if ( child.nodeType === 1 ) { if ( ! child.classList.contains( 'lo-punct' ) ) walk( child ); return; }
				if ( child.nodeType !== 3 || ! /[A-Za-z0-9][.,?!]/.test( child.nodeValue ) ) return;
				var frag = document.createDocumentFragment();
				child.nodeValue.split( /(?<=[A-Za-z0-9])([.,?!])/ ).forEach( function ( part, i ) {
					if ( ! part ) return;
					if ( i % 2 ) {
						var sp = document.createElement( 'span' );
						sp.className = 'lo-punct';
						sp.textContent = part;
						frag.appendChild( sp );
					} else {
						frag.appendChild( document.createTextNode( part ) );
					}
				} );
				child.parentNode.replaceChild( frag, child );
			} );
		}( root ) );
	}
	var splitSel = '.lo-hero h1, .lo-page-hero h1:not(.lo-kicker-h1)';
	// Dark-section headlines get the same word mask as the hero, played when they scroll into view,
	// so the light sections (fade and rise) and the dark ones (mask) read as different chapters.
	var maskSel = '.entry-content .is-style-navy h2, .entry-content .lo-cta h2';
	$$( '.entry-content :is(h1, h2, h3, h4)' ).forEach( function ( h ) {
		if ( reduce || ! ( 'IntersectionObserver' in window ) || ! h.matches( splitSel + ', ' + maskSel ) ) tightenPunct( h ); // split headlines are done after splitting
	} );

	/* ---------- Essentials: a small line icon before each word (decorative; the words are unchanged) ---------- */
	var essIcons = {
		'electricity': '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
		'heating': '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
		'internet': '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/>',
		'business rates': '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
		'water': '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
		'cleaning': '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4M5 17v4M3 19h4"/>',
		'furniture': '<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0z"/><path d="M5 18v2M19 18v2"/>',
		'kitchen': '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v2M10 2v2M14 2v2"/>',
		'mail handling': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
		'security': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
		'24/7 access': '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>'
	};
	$$( '.lo-essentials-list p' ).forEach( function ( p ) {
		var path = essIcons[ p.textContent.trim().toLowerCase() ];
		if ( ! path ) return;
		var ico = document.createElement( 'span' );
		ico.className = 'lo-ess-ico';
		ico.setAttribute( 'aria-hidden', 'true' );
		ico.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
		p.insertBefore( ico, p.firstChild );
	} );

	/* Same icons on the "What's included" grids (inner pages) */
	var incAlias = { 'high-speed internet': 'internet', 'office furniture': 'furniture', 'kitchen facilities': 'kitchen', 'furnished': 'furniture', 'desks and chairs': 'furniture', 'building security': 'security' };
	$$( '.lo-inclusions > li' ).forEach( function ( li ) {
		var key = li.textContent.trim().toLowerCase();
		var path = essIcons[ incAlias[ key ] || key ];
		if ( ! path ) return;
		var ico = document.createElement( 'span' );
		ico.className = 'lo-inc-ico';
		ico.setAttribute( 'aria-hidden', 'true' );
		ico.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
		li.insertBefore( ico, li.firstChild );
	} );

	/* ---------- Essentials marquee: duplicate for a seamless loop, add a pause button ---------- */
	$$( '.lo-essentials' ).forEach( function ( band ) {
		var list = band.querySelector( '.lo-essentials-list' );
		if ( ! list || reduce ) return;
		var items = $$( 'p', list );
		if ( ! items.length ) return;
		var host = items[0].parentNode;
		var track = document.createElement( 'div' );
		track.className = 'lo-marquee-track';
		items.forEach( function ( p ) { track.appendChild( p ); } );
		host.appendChild( track );
		var clone = track.cloneNode( true );
		clone.setAttribute( 'aria-hidden', 'true' );
		host.appendChild( clone );
		list.classList.add( 'is-marquee' );
		var btn = document.createElement( 'button' );
		btn.type = 'button';
		btn.className = 'lo-marquee-toggle';
		btn.setAttribute( 'aria-label', 'Pause scrolling text' );
		btn.textContent = '❚❚';
		btn.addEventListener( 'click', function () {
			var paused = list.classList.toggle( 'is-paused' );
			btn.setAttribute( 'aria-label', paused ? 'Play scrolling text' : 'Pause scrolling text' );
			btn.textContent = paused ? '▶' : '❚❚';
		} );
		band.appendChild( btn );
	} );

	/* ---------- Button glyph: the live copy starts "▣ Book a Viewing". The character stays in the
	   text; it is wrapped so screen readers skip it and CSS draws a chat icon over it. ---------- */
	$$( '.wp-block-button__link' ).forEach( function ( a ) {
		var t = a.firstChild;
		if ( ! t || t.nodeType !== 3 || t.nodeValue.trim().charAt( 0 ) !== '\u25A3' ) return;
		var i = t.nodeValue.indexOf( '\u25A3' );
		var ico = document.createElement( 'span' );
		ico.className = 'lo-ico';
		ico.setAttribute( 'aria-hidden', 'true' );
		ico.textContent = '\u25A3';
		t.nodeValue = t.nodeValue.slice( 0, i ) + t.nodeValue.slice( i + 1 );
		a.insertBefore( ico, t );
	} );

	if ( reduce || ! ( 'IntersectionObserver' in window ) ) {
		onScroll();
		return;
	}

	doc.classList.add( 'lo-motion' );

	/* ---------- Letterbox: bars part as the page opens (front page only) ---------- */
	var hero = document.querySelector( '.lo-hero' );
	var startDelay = 0;
	// Plays on every fresh load of the home page (including reload), but not when the
	// visitor comes back with the Back or Forward button.
	var backNav = false;
	try {
		var nav = performance.getEntriesByType( 'navigation' )[ 0 ];
		backNav = !! nav && nav.type === 'back_forward';
	} catch ( err ) {}
	if ( hero && window.scrollY < 50 && ! backNav ) {
		var box = deco( 'lo-letterbox', body );
		// The bars part at once and the headline rises under them, so it is readable within about a second.
		window.requestAnimationFrame( function () {
			window.requestAnimationFrame( function () { box.classList.add( 'is-open' ); } );
		} );
		setTimeout( function () { box.parentNode && box.parentNode.removeChild( box ); }, 1000 );
	}

	/* ---------- One light sweep across the hero ---------- */
	if ( hero ) deco( 'lo-sweep', hero );

	/* ---------- Word-by-word headline reveal (wraps words; text is unchanged) ---------- */
	function splitWords( h ) {
		var n = 0;
		( function walk( node, inHl ) {
			Array.prototype.slice.call( node.childNodes ).forEach( function ( child ) {
				if ( child.nodeType === 3 ) {
					var frag = document.createDocumentFragment();
					child.nodeValue.split( /(\s+)/ ).forEach( function ( part ) {
						if ( ! part ) return;
						if ( /^\s+$/.test( part ) ) { frag.appendChild( document.createTextNode( part ) ); return; }
						var outer = document.createElement( 'span' );
						outer.className = 'lo-word';
						var inner = document.createElement( 'span' );
						if ( inHl ) inner.className = 'lo-hl';
						inner.style.setProperty( '--lo-w', n++ );
						inner.textContent = part;
						outer.appendChild( inner );
						frag.appendChild( outer );
					} );
					child.parentNode.replaceChild( frag, child );
				} else if ( child.nodeType === 1 && child.tagName !== 'BR' ) {
					var hl = child.classList.contains( 'lo-hl' );
					walk( child, inHl || hl );
					if ( hl ) { // unwrap: each word now carries the highlight itself
						while ( child.firstChild ) child.parentNode.insertBefore( child.firstChild, child );
						child.remove();
					}
				}
			} );
		}( h, false ) );
		h.classList.add( 'lo-split-ready' );
	}
	/* Split headings can play any number of times: prepSplit puts the words back under their mask,
	   playSplit raises them and later restores the original markup (screen readers get plain text). */
	function prepSplit( h ) {
		clearTimeout( h.loPlayT );
		clearTimeout( h.loSettleT );
		h.innerHTML = h.loOriginal;
		h.classList.remove( 'is-in', 'lo-settled' );
		splitWords( h );
		tightenPunct( h );
		h.loPrepped = true;
	}
	function playSplit( h, delay ) {
		h.loPrepped = false;
		h.loPlayT = setTimeout( function () { h.classList.add( 'is-in' ); }, delay );
		h.loSettleT = setTimeout( function () {
			h.innerHTML = h.loOriginal;
			h.classList.remove( 'lo-split-ready' );
			h.classList.add( 'lo-settled' );
			tightenPunct( h );
		}, delay + 4540 );
	}
	$$( splitSel ).forEach( function ( h ) {
		h.loOriginal = h.innerHTML;
		prepSplit( h );
		playSplit( h, startDelay + 60 );
	} );

	/* Restart a block's CSS animations (hero photo push, light sweep, gold foil) */
	function restartCss( el ) {
		el.classList.add( 'lo-restart' );
		void el.offsetWidth;
		el.classList.remove( 'lo-restart' );
	}

	/* ---------- Scroll reveals ---------- */
	var selector = [
		'.lo-section h2', '.is-style-tinted h2', '.is-style-navy h2', '.lo-cta h2',
		'.lo-eyebrow', '.lo-lead', '.lo-small', '.lo-callout', '.lo-aside', '.lo-more',
		'.lo-price-card', '.lo-feature', '.lo-loc-row', '.lo-faq-item',
		'.lo-inclusions > li', '.lo-addr-list > li', '.lo-addr-grid p',
		'.lo-frame', '.wp-block-image.lo-photo', '.wp-block-table', '.wp-block-details',
		'.lo-section .wp-block-buttons', '.is-style-tinted .wp-block-buttons', '.is-style-navy .wp-block-buttons', '.lo-cta .wp-block-buttons',
		'.lo-split .wp-block-list', '.leaflet-map', '.lo-form-panel'
	].join( ',' );
	var items = $$( selector ).filter( function ( el ) {
		return ! el.closest( '.lo-hero, .lo-page-hero, .lo-essentials, .animated, .o-anim-ready, .hidden-animated' ) && ! el.parentElement.closest( '.lo-rv' ) && ! el.matches( maskSel );
	} );
	items.forEach( function ( el ) {
		var siblings = Array.prototype.filter.call( el.parentElement.children, function ( c ) { return items.indexOf( c ) > -1; } );
		el.style.setProperty( '--lo-i', Math.min( siblings.indexOf( el ), 3 ) );
		el.classList.add( 'lo-rv' );
	} );
	/* Every entrance replays: it plays when its block comes into view, and resets once the block
	   has fully left the screen, so scrolling back to it (up or down) plays it again. */
	var io = new IntersectionObserver( function ( entries ) {
		entries.forEach( function ( e ) {
			e.target.classList.toggle( 'is-in', e.isIntersecting );
		} );
	}, { rootMargin: '0px 0px -4% 0px', threshold: 0 } );
	items.forEach( function ( el ) { io.observe( el ); } );

	$$( maskSel ).forEach( function ( h ) {
		if ( h.closest( '.animated' ) ) { tightenPunct( h ); return; }
		h.loOriginal = h.innerHTML;
		prepSplit( h );
		h.classList.add( 'lo-mask-h' );
	} );

	var replay = new IntersectionObserver( function ( entries ) {
		entries.forEach( function ( e ) {
			var el = e.target;
			if ( el.matches( '.lo-frame-desk' ) ) {
				// "Bring your laptop" photo: zoom out and drift right once a third of it is on screen
				if ( e.intersectionRatio >= 0.35 ) el.classList.add( 'is-playing' );
				else if ( ! e.isIntersecting ) el.classList.remove( 'is-playing' );
				return;
			}
			if ( el.loOriginal !== undefined ) { // split headings
				if ( e.isIntersecting && el.loPrepped ) playSplit( el, 60 );
				else if ( ! e.isIntersecting && ! el.loPrepped ) prepSplit( el );
				return;
			}
			if ( el.matches( '.lo-hero' ) ) { // only the light sweep replays; the headline and photo play once
				var sweep = el.querySelector( '.lo-sweep' );
				if ( e.isIntersecting && el.loOut && sweep ) restartCss( sweep );
				el.loOut = ! e.isIntersecting;
				return;
			}
			if ( el.matches( '.lo-plugin-anim' ) ) { // Blocks Animation plugin items (the plugin plays them only once)
				if ( e.isIntersecting && ! el.loSeen ) { el.loSeen = true; return; } // first play is the plugin's
				if ( ! el.loSeen ) return;
				if ( ! e.isIntersecting && ! el.loAnimHidden ) {
					el.loAnimCls = el.loAnimCls || Array.prototype.filter.call( el.classList, function ( c ) {
						return /^(fade|zoom|slide|bounce|flip|back|rotate|lightSpeed)In\w*$|^delay-/.test( c );
					} );
					el.classList.remove( 'animated' );
					el.loAnimCls.forEach( function ( c ) { el.classList.remove( c ); } );
					el.classList.add( 'lo-anim-hide' );
					el.loAnimHidden = true;
				} else if ( e.isIntersecting && el.loAnimHidden ) {
					el.classList.remove( 'lo-anim-hide' );
					void el.offsetWidth;
					el.classList.add( 'animated' );
					el.loAnimCls.forEach( function ( c ) { el.classList.add( c ); } );
					el.loAnimHidden = false;
				}
			}
		} );
	}, { threshold: [ 0, 0.35 ] } );
	$$( '.lo-frame-desk' ).forEach( function ( el ) { el.classList.add( 'lo-desk-wait' ); replay.observe( el ); } );
	// Top-of-page headlines (splitSel) play once on load; section headlines (maskSel) replay.
	$$( maskSel ).forEach( function ( h ) { if ( h.loOriginal !== undefined ) replay.observe( h ); } );
	$$( '.lo-hero' ).forEach( function ( el ) { replay.observe( el ); } );
	$$( '.entry-content :is(.animated, .o-anim-ready, .hidden-animated)' ).forEach( function ( el ) { el.classList.add( 'lo-plugin-anim' ); replay.observe( el ); } );

	/* Prices are shown as written: no count-up, so a visitor never sees a wrong figure. */

	/* Terms card (About, Contact): on wide screens its bottom lines up with the last address card. */
	var termsCards = document.querySelectorAll( '.lo-terms-card' );
	function alignTerms() {
		termsCards.forEach( function ( card ) {
			card.style.minHeight = '';
			if ( window.innerWidth < 1025 ) { return; }
			var grid = card.closest( '.lo-where-grid' );
			var last = grid && grid.querySelector( '.lo-addr-list li:last-child' );
			if ( ! last ) { return; }
			var h = last.getBoundingClientRect().bottom - card.getBoundingClientRect().top;
			if ( h > card.offsetHeight ) { card.style.minHeight = Math.round( h ) + 'px'; }
		} );
	}
	if ( termsCards.length ) {
		alignTerms();
		window.addEventListener( 'load', alignTerms );
		window.addEventListener( 'resize', alignTerms );
		if ( document.fonts && document.fonts.ready ) { document.fonts.ready.then( alignTerms ); }
	}

	/* FAQ page: pin the background logo where the closed list sits, so it stays still as questions open. */
	var faqSec = document.querySelector( '.lo-faq-page' );
	function pinFaqMark() {
		if ( ! faqSec ) { return; }
		var opened = faqSec.querySelectorAll( 'details[open]' );
		opened.forEach( function ( d ) { d.open = false; } );
		faqSec.style.setProperty( '--lo-faq-mid', Math.round( faqSec.offsetHeight / 2 ) + 'px' );
		opened.forEach( function ( d ) { d.open = true; } );
	}
	if ( faqSec ) {
		pinFaqMark();
		window.addEventListener( 'load', pinFaqMark );
		window.addEventListener( 'resize', pinFaqMark );
		if ( document.fonts && document.fonts.ready ) { document.fonts.ready.then( pinFaqMark ); }
	}


	/* Links to other websites (Google Maps, WhatsApp, documents) open in a new tab, so the
	   visitor keeps their place here; links within this site stay in the same tab. Done on
	   click as well, so links added later (e.g. the map's credit line) behave the same. */
	function isOutside( a ) {
		if ( ! a || ! a.href || a.hasAttribute( 'download' ) ) return false;
		var u;
		try { u = new URL( a.href, location.href ); } catch ( err ) { return false; }
		return ( u.protocol === 'http:' || u.protocol === 'https:' ) && u.host !== location.host;
	}
	function markOutside( a ) {
		a.target = '_blank';
		var rel = ( a.getAttribute( 'rel' ) || '' ).split( /\s+/ ).filter( Boolean );
		[ 'noopener', 'noreferrer' ].forEach( function ( r ) { if ( rel.indexOf( r ) < 0 ) rel.push( r ); } );
		a.setAttribute( 'rel', rel.join( ' ' ) );
	}
	Array.prototype.forEach.call( document.querySelectorAll( 'a[href]' ), function ( a ) {
		if ( isOutside( a ) ) markOutside( a );
		else if ( a.target === '_blank' ) a.removeAttribute( 'target' ); // own pages never open a new tab
	} );
	document.addEventListener( 'click', function ( e ) {
		var a = e.target.closest && e.target.closest( 'a[href]' );
		if ( a && isOutside( a ) && a.target !== '_blank' ) markOutside( a );
	}, true );

	onScroll();
}() );
