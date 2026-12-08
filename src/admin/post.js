import './post.scss';

// Copy the "[bcb id=…]" shortcode from the Business Cards list-table column.
// Kept dependency-free (no wp.i18n) so it never throws on the list screen.
window.copyBPlAdminShortcode = ( id ) => {
	const wrap = document.getElementById( 'bPlAdminShortcode-' + id );
	if ( ! wrap ) {
		return;
	}

	const input = wrap.querySelector( 'input' );
	const tooltip = wrap.querySelector( '.tooltip' );
	const text = input ? input.value : '';

	const done = () => {
		if ( ! tooltip ) {
			return;
		}
		tooltip.innerHTML = 'Copied Successfully!';
		tooltip.classList.add( 'copied' );
		setTimeout( () => {
			tooltip.innerHTML = 'Copy To Clipboard';
			tooltip.classList.remove( 'copied' );
		}, 1500 );
	};

	const legacyCopy = () => {
		if ( input ) {
			input.select();
			input.setSelectionRange( 0, 99999 );
		}
		try {
			document.execCommand( 'copy' );
			done();
		} catch ( e ) {
			// copy unsupported — nothing else to do
		}
	};

	if ( navigator.clipboard && navigator.clipboard.writeText ) {
		navigator.clipboard.writeText( text ).then( done ).catch( legacyCopy );
	} else {
		legacyCopy();
	}
};
