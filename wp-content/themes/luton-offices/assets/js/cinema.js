/**
 * Luton Offices: scroll-linked scenes (GSAP + ScrollTrigger).
 *
 * Every scene is scrubbed to the scrollbar: nothing is pinned and scrolling is
 * never taken over, so the page always moves at the visitor's pace. Scenes
 * drive CSS custom properties or individual transform properties (translate,
 * scale) so they compose with the CSS entrances in site.css instead of
 * overriding them. All of it is skipped when the visitor prefers reduced motion;
 * the page is complete and readable without this file.
 *
 *   1. Hero fade-out: photo pushes in, headline layers drift apart, picture fades to ink.
 *   2. Price cards: the row tilts up from the floor like a camera dolly (wide screens).
 *   3. Locations: building names glide in against their numbers.
 *   4. Closing banner: a framed shot opens out to full screen.
 *   5. Photo parallax: framed photos and the banner photo drift against the page.
 *
 * Scrubbed tweens use ease 'none' so each scene maps 1:1 to the scrollbar (the
 * scrub lag supplies the softness). The tilt only runs where there is a mouse:
 * 3D rotation is left out on touch screens.
 */
( function () {
	'use strict';

	if ( ! window.gsap || ! window.ScrollTrigger ) return;
	var gsap = window.gsap;
	gsap.registerPlugin( window.ScrollTrigger );

	var root = document.documentElement;
	var $$ = function ( sel, ctx ) { return Array.prototype.slice.call( ( ctx || document ).querySelectorAll( sel ) ); };
	var mm = gsap.matchMedia();

	mm.add(
		{
			motion: '(prefers-reduced-motion: no-preference)',
			wide: '(min-width: 900px)',
			tilt: '(min-width: 900px) and (hover: hover) and (pointer: fine)'
		},
		function ( ctx ) {
			if ( ! ctx.conditions.motion ) return;
			var wide = ctx.conditions.wide;
			root.classList.add( 'lo-gsap' );
			var fades = [];

			/* 1. Hero fade-out: one variable (--lo-out, 0 → 1) drives push, drift and fade in CSS */
			$$( '.lo-hero, .lo-page-hero' ).forEach( function ( hero ) {
				// Content may sit inside the group's inner container: layer its children, not the wrapper.
				var layers = $$( ':scope > :not(.lo-sweep, .wp-block-group__inner-container), :scope > .wp-block-group__inner-container > *', hero );
				// Fade layer under the text (see site.css): the picture darkens, the words keep their contrast.
				var fade = document.createElement( 'div' );
				fade.className = 'lo-fade';
				fade.setAttribute( 'aria-hidden', 'true' );
				hero.appendChild( fade );
				fades.push( fade );
				layers.forEach( function ( el, i ) {
					// The headline travels furthest; lower layers lag behind it, which separates the planes.
					el.style.setProperty( '--lo-depth', el.matches( 'h1' ) ? 1.35 : Math.max( 0.45, 0.95 - i * 0.1 ) );
				} );
				gsap.fromTo( hero, { '--lo-out': 0 }, {
					'--lo-out': 1,
					ease: 'none',
					scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 }
				} );
			} );

			/* 2. Price cards: dolly-up tilt (wide screens with a mouse; on touch and phones the plugin's fade is enough) */
			if ( ctx.conditions.tilt ) {
				$$( '.lo-price-card' ).map( function ( card ) { return card.closest( '.wp-block-columns' ); } )
					.filter( function ( row, i, all ) { return row && all.indexOf( row ) === i; } )
					.forEach( function ( row ) {
						gsap.fromTo( row,
							{ rotationX: 8, scale: 0.96, y: 48, transformPerspective: 1400, transformOrigin: '50% 100%' },
							{
								rotationX: 0, scale: 1, y: 0, ease: 'none',
								// Flat by the time the row's top is three-quarters up the screen, before the prices are read
								scrollTrigger: { trigger: row, start: 'top 98%', end: 'top 72%', scrub: 0.8 }
							}
						);
					} );
			}

			/* 3. Locations: names glide in from the right while numbers count in from the left */
			$$( '.lo-loc-row' ).forEach( function ( row ) {
				gsap.fromTo( row, { '--lo-drift': wide ? 120 : 40 }, {
					'--lo-drift': 0,
					ease: 'none',
					scrollTrigger: { trigger: row, start: 'top bottom', end: 'top 55%', scrub: 0.7 }
				} );
			} );

			/* 4. Closing banner: framed shot opens to full bleed (--lo-in, 0 → 1) */
			$$( '.lo-cta' ).forEach( function ( cta ) {
				gsap.fromTo( cta, { '--lo-in': 0 }, {
					'--lo-in': 1,
					ease: 'none',
					// clamp(): the banner sits near the page end, so make sure it can fully open
					scrollTrigger: { trigger: cta, start: 'top bottom', end: 'clamp(top 25%)', scrub: 0.8 }
				} );
			} );

			/* 5. Photo parallax (--lo-par in px; was a scroll handler in site.js that read layout every frame) */
			$$( '.lo-frame, .wp-block-image.lo-photo, .lo-cta' ).forEach( function ( el ) {
				var range = el.classList.contains( 'lo-cta' ) ? 60 : 36;
				// Same direction as before: the photo lags the page (negative on the way in, positive on the way out)
				gsap.fromTo( el, { '--lo-par': -range + 'px' }, {
					'--lo-par': range + 'px',
					ease: 'none',
					scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
				} );
			} );

			/* (The "Bring your laptop" photo's arrival zoom is a one-off CSS animation started in site.js.) */

			// Web fonts change heights; measure again once they are in.
			if ( document.fonts && document.fonts.ready ) document.fonts.ready.then( function () { window.ScrollTrigger.refresh(); } );

			return function () {
				root.classList.remove( 'lo-gsap' );
				fades.forEach( function ( el ) { el.parentNode && el.parentNode.removeChild( el ); } );
			};
		}
	);
}() );
