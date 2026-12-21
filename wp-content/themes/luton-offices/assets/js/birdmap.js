/**
 * Luton Offices: bird's-eye location map.
 *
 * Opens high above Luton, then flies down to the offices when the map scrolls
 * into view: all four buildings on the Locations page, or one building (with
 * the other three still marked) on a building page. Gold numbered pins with
 * labels drop in once the camera lands. Plays again each time the map comes
 * back into view. Reduced motion: no flight, the map simply shows the offices.
 *
 * Coordinates are fixed (no geocoding at page load), so every pin always shows.
 */
( function () {
	'use strict';

	var PLACES = [
		{ id: 'britannic-house', name: 'Britannic House', street: '18–20 Dunstable Road', ll: [ 51.8808892, -0.4230909 ], side: 'up' },
		{ id: 'st-georges-chambers', name: 'St. Georges Chambers', street: '74 George Street', ll: [ 51.8797893, -0.4171213 ], side: 'down' },
		{ id: 'connaught-house', name: 'Connaught House', street: '15–17 Upper George Street', ll: [ 51.8796784, -0.4193366 ], side: 'up' },
		{ id: 'temple-chambers', name: 'Temple Chambers', street: '68–72 Stuart Street', ll: [ 51.8794439, -0.4214874 ], side: 'down' }
	];
	var SKY = { center: [ 51.8835, -0.4195 ], zoom: 11.5 }; // bird's-eye over the whole town

	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	// Shared with birdmap-google.js. With a Google Maps key set, Google draws the map and this
	// Leaflet version is only the fallback (no key, or the key is refused).
	window.loBirdmap = { places: PLACES, sky: SKY, leaflet: run };
	if ( ! ( window.loBirdmapCfg && window.loBirdmapCfg.key ) ) run();

	function run() {
	if ( ! window.L ) return;
	Array.prototype.forEach.call( document.querySelectorAll( '.lo-birdmap' ), function ( el ) {
		// Build the map, and fetch its tiles, only when it is about to scroll into view.
		if ( ! ( 'IntersectionObserver' in window ) ) { setup( el ); return; }
		var near = new IntersectionObserver( function ( entries ) {
			if ( entries.some( function ( e ) { return e.isIntersecting; } ) ) { near.disconnect(); setup( el ); }
		}, { rootMargin: '300px 0px' } );
		near.observe( el );
	} );
	function setup( el ) {
		var focusId = el.getAttribute( 'data-focus' ) || '';
		var focus = PLACES.filter( function ( p ) { return p.id === focusId; } )[ 0 ];
		var small = el.clientWidth < 600;

		var map = L.map( el, {
			zoomControl: false,
			scrollWheelZoom: false,
			dragging: ! L.Browser.mobile,
			tap: false,
			zoomSnap: 0.25,
			attributionControl: true
		} );
		L.control.zoom( { position: 'bottomright' } ).addTo( map );
		map.attributionControl.setPrefix( false );
		L.tileLayer( 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
			maxZoom: 19,
			attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
		} ).addTo( map );

		var markers = PLACES.map( function ( p, i ) {
			var cls = 'lo-pin lo-pin--' + p.side + ( focus ? ( p === focus ? ' is-focus' : ' is-dim' ) : '' );
			var html =
				'<span class="lo-pin-dot">0' + ( i + 1 ) + '</span>' +
				'<span class="lo-pin-label"><b>' + p.name + '</b><small>' + p.street + '</small></span>';
			var m = L.marker( p.ll, {
				icon: L.divIcon( { className: cls, html: html, iconSize: [ 0, 0 ] } ),
				title: p.name,
				alt: p.name,
				riseOnHover: true
			} );
			if ( p !== focus ) {
				m.on( 'click', function () { window.location.href = '/locations/' + p.id + '/'; } );
			}
			return m.addTo( map );
		} );

		var bounds = L.latLngBounds( PLACES.map( function ( p ) { return p.ll; } ) );
		var pad = small ? [ 85, 70 ] : [ 130, 110 ];
		function land( animate ) {
			if ( focus && ! small ) { // phones always land on all four buildings (the building's own pin is highlighted)
				var z = small ? 16.5 : 17;
				if ( animate ) map.flyTo( focus.ll, z, { duration: 3.2, easeLinearity: 0.12 } );
				else map.setView( focus.ll, z, { animate: false } );
			} else if ( animate ) {
				map.flyToBounds( bounds, { padding: pad, duration: 3.2, easeLinearity: 0.12, maxZoom: 17 } );
			} else {
				map.fitBounds( bounds, { padding: pad, animate: false, maxZoom: 17 } );
			}
		}
		function showPins() {
			markers.forEach( function ( m, i ) {
				var node = m.getElement();
				if ( ! node ) return;
				node.style.setProperty( '--lo-pin-delay', ( reduce ? 0 : i * 140 ) + 'ms' );
				node.classList.add( 'is-in' );
			} );
		}
		function hidePins() {
			markers.forEach( function ( m ) { var n = m.getElement(); if ( n ) n.classList.remove( 'is-in' ); } );
		}

		if ( reduce || ! ( 'IntersectionObserver' in window ) ) {
			land( false );
			showPins();
			return;
		}

		map.setView( SKY.center, SKY.zoom, { animate: false } );
		var flying = false;
		var io = new IntersectionObserver( function ( entries ) {
			entries.forEach( function ( e ) {
				if ( e.isIntersecting && e.intersectionRatio >= 0.35 && ! flying ) {
					flying = true;
					map.once( 'moveend', showPins );
					land( true );
				} else if ( ! e.isIntersecting && flying ) {
					// Off screen: back up to the sky, so the flight plays again next time.
					flying = false;
					map.stop();
					hidePins();
					map.setView( SKY.center, SKY.zoom, { animate: false } );
				}
			} );
		}, { threshold: [ 0, 0.35 ] } );
		io.observe( el );
	}
	}
}() );
