import { registerPlugin } from '@wordpress/plugins';
import { useSelect, useDispatch } from '@wordpress/data';
import { store as blockEditorStore, BlockIcon } from '@wordpress/block-editor';
import { store as blocksStore, createBlock } from '@wordpress/blocks';
import { store as editorStore } from '@wordpress/editor';
import { useState, useEffect, useRef } from '@wordpress/element';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';

import './style.scss';
import ShortcodeClip from './ShortcodeClip';

/**
 * The block category every Business Card block registers under (see Init.php
 * `registerBlockCategory`). We read the live block registry and surface only
 * the blocks in this category, so the chooser automatically reflects pro
 * gating and the "Disabled Blocks" option without any hardcoded list.
 */
const CATEGORY = 'business-cards';

/**
 * Palette used to colour the template tiles, cycled by index so the grid looks
 * like the branded picker mockup rather than a flat list.
 */
const TILE_COLORS = [
	'#36b1c4', '#3fc1a3', '#f76d6d', '#f5a623',
	'#7b6ef6', '#5b78c9', '#d65bd6', '#34b870',
	'#e8466a', '#f7b500', '#3f7be0', '#9b59f6',
	'#3aa6e8', '#5a6b78', '#2ecc8f', '#ef8c3a',
];

const Chooser = () => {
	const { blocks, blockCount } = useSelect((select) => {
		const types = select(blocksStore).getBlockTypes();
		return {
			blocks: types.filter((b) => b.category === CATEGORY),
			blockCount: select(blockEditorStore).getBlockCount(),
		};
	}, []);

	const { insertBlocks, updateSettings } = useDispatch(blockEditorStore);

	const [open, setOpen] = useState(false);
	const [dismissed, setDismissed] = useState(false);

	// Guards the auto-insert path so it runs at most once, even if this effect
	// re-fires before the store reflects the freshly inserted block.
	const handled = useRef(false);

	// Lock the post to a single block: once a card is present, lock the editor
	// so no further blocks can be inserted, moved, or removed. While empty the
	// lock is released so the chooser (or default appender) can drop one in.
	useEffect(() => {
		updateSettings({ templateLock: blockCount >= 1 ? 'all' : false });
	}, [blockCount, updateSettings]);

	useEffect(() => {
		// Once the post has any block, the picker has served its purpose.
		if (blockCount !== 0) {
			handled.current = true;
			setOpen(false);
			return;
		}

		if (dismissed || handled.current || !blocks.length) {
			return;
		}

		// Free installs ship a single block — skip the picker and drop the
		// card straight in, matching the previous one-block behaviour.
		if (blocks.length === 1) {
			handled.current = true;
			insertBlocks(createBlock(blocks[0].name));
			return;
		}

		setOpen(true);
	}, [blockCount, dismissed, blocks, insertBlocks]);

	if (!open) {
		return null;
	}

	const choose = (name) => {
		handled.current = true;
		insertBlocks(createBlock(name));
		setOpen(false);
	};

	const close = () => {
		setOpen(false);
		setDismissed(true);
	};

	return (
		<div className="bcbChooserOverlay" role="dialog" aria-modal="true" aria-label={__('Choose a business card template', 'business-card-block')}>
			<div className="bcbChooserBackdrop" onClick={close} />

			<div className="bcbChooserPanel">
				<button
					type="button"
					className="bcbChooserClose"
					onClick={close}
					aria-label={__('Close', 'business-card-block')}
				>
					&times;
				</button>

				<h2 className="bcbChooserHeading">
					{__('Choose a Business Card Template', 'business-card-block')}
				</h2>

				<p className="bcbChooserSubheading">
					{__('Pick a design to start with. You can fully customise it afterwards.', 'business-card-block')}
				</p>

				<div className="bcbChooserGrid">
					{blocks.map((block, index) => (
						<button
							type="button"
							key={block.name}
							className="bcbChooserItem"
							style={{ backgroundColor: TILE_COLORS[index % TILE_COLORS.length] }}
							onClick={() => choose(block.name)}
						>
							<span className="bcbChooserItemIcon">
								<BlockIcon icon={block.icon} showColors={false} />
							</span>

							<span className="bcbChooserItemTitle">{block.title}</span>
						</button>
					))}
				</div>
			</div>
		</div>
	);
};

registerPlugin('bcb-block-chooser', { render: Chooser });

/**
 * Show the "[bcb id=…]" copy-to-clipboard box (the ClipBoard component) above
 * every Business Card block while editing a `bcb` post. Centralised here so all
 * card blocks (free + pro) get an identical box without each block having to
 * render it itself.
 */
const withShortcodeBox = createHigherOrderComponent((BlockEdit) => (props) => {
	const { postType, postId } = useSelect((select) => {
		const editor = select(editorStore);
		return {
			postType: editor?.getCurrentPostType?.(),
			postId: editor?.getCurrentPostId?.(),
		};
	}, []);

	const isCardBlock = useSelect(
		(select) => select(blocksStore).getBlockType(props.name)?.category === CATEGORY,
		[props.name]
	);

	if (postType !== 'bcb' || !isCardBlock) {
		return <BlockEdit {...props} />;
	}

	return (
		<>
			<ShortcodeClip shortCode={`[bcb id="${postId}"]`} />
			<BlockEdit {...props} />
		</>
	);
}, 'withBcbShortcodeBox');

addFilter('editor.BlockEdit', 'bcb/with-shortcode-box', withShortcodeBox);
