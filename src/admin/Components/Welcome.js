import { useState } from 'react';
import { withSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';

import Button from '../../../../bpl-tools/Components/Button/Button';
import Changelog from '../../../../bpl-tools/Admin/Welcome/Changelog';
import { ProBanner } from '../../utils/premiumAdmin';
import BlocksCard from '../../../../bpl-tools/Admin/Blocks/Card';
import GettingStartedTabs from './GettingStartedTabs';
import supportThumbnail from '../../../../bpl-tools/Admin/assets/image/support.png';
import { closeIcon, playIcon } from '../../../../bpl-tools/utils/icons';


const getYoutubeEmbedSrc = (url) => {
    const regRegular = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const regShort = /youtu\.be\/([^#&?]+)/;
    let videoId = '';
    const match = url.match(regRegular);
    if (match && match[2]?.length === 11) videoId = match[2];
    else {
        const shortMatch = url.match(regShort);
        if (shortMatch && shortMatch[1]?.length === 11) videoId = shortMatch[1];
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1` : url;
};

const PlusIcon = () => <svg viewBox='0 0 24 24' width={15} height={15} fill='none' stroke='currentColor' strokeWidth={2.4} strokeLinecap='round' strokeLinejoin='round'>
    <line x1='12' y1='5' x2='12' y2='19' />
    <line x1='5' y1='12' x2='19' y2='12' />
</svg>;
const CrownIcon = () => <svg viewBox='0 0 24 24' width={14} height={15} fill='none' stroke='currentColor' strokeWidth={1.8} strokeLinecap='round' strokeLinejoin='round'>
    <path d='M3 17l3-9 4 5 2-7 2 7 4-5 3 9' />
    <line x1='3' y1='21' x2='21' y2='21' />
</svg>;
const ArrowRightIcon = () => <svg viewBox='0 0 24 24' width={13} height={13} fill='none' stroke='currentColor' strokeWidth={2.5} strokeLinecap='round' strokeLinejoin='round'>
    <line x1='5' y1='12' x2='19' y2='12' />
    <polyline points='12 5 19 12 12 19' />
</svg>;
const GridIcon = () => <svg viewBox='0 0 24 24' width={14} height={14} fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' strokeLinejoin='round'>
    <rect x='3' y='3' width='7' height='7' rx='1' />
    <rect x='14' y='3' width='7' height='7' rx='1' />
    <rect x='3' y='14' width='7' height='7' rx='1' />
    <rect x='14' y='14' width='7' height='7' rx='1' />
</svg>;

const FACEBOOK_ICON = <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 292 512' fill='#1877F2' width={18} height={18}>
    <path d='m66 299.3v212.7h116v-212.7h86.5l18-97.8h-104.5v-34.6c0-51.7 20.3-71.5 72.7-71.5 16.3 0 29.4 0.4 37 1.2v-88.7c-14.3-3.9-49.3-7.9-69.5-7.9-106.9 0-156.2 50.5-156.2 159.4v42.1h-66v97.8z' />
</svg>;

/**
 * Default `helpItems` factory — used when the consumer doesn't pass its own.
 * Mirrors the four CTAs every bPlugins V4 dashboard ships with.
 */
const defaultHelpItems = ({ slug, name }) => {
    const product = name || __('this plugin', 'business-card-block');

    return [
        {
            title: __('Need any Assistance?', 'business-card-block'),
            description: __('Our Expert Support Team is always ready to help you out promptly.', 'business-card-block'),
            link: 'https://bplugins.com/support',
            linkText: __('Contact Support', 'business-card-block'),
            image: supportThumbnail
        },
        {
            titleIcon: FACEBOOK_ICON,
            title: __('Join Our Community', 'business-card-block'),
            description: __('Get tutorials, plugin updates, feature announcements, and support from other WordPress users.', 'business-card-block'),
            link: 'https://facebook.com/groups/1828495198556137',
            linkText: __('Join Now →', 'business-card-block')
        },
        {
            title: __('Request A Feature', 'business-card-block'),
            description: sprintf(
                /* translators: %s: the plugin name. */
                __('Have an idea that would make %s even better? Let us know — we love hearing from you.', 'business-card-block'),
                product
            ),
            link: 'https://bplugins.com/support/',
            linkText: __('Submit Request →', 'business-card-block')
        },
        {
            title: sprintf(
                /* translators: %s: the plugin name. */
                __('Loving %s? ⭐', 'business-card-block'),
                product
            ),
            description: __("We're a small team pouring our heart into this plugin — your honest review keeps us going and helps other WordPress creators discover it. It only takes 30 seconds, and it means the world to us. 🙏", 'business-card-block'),
            link: slug ? `https://wordpress.org/support/plugin/${slug}/reviews/#new-post` : '',
            linkText: __('Leave a Review', 'business-card-block')
        }
    ];
};

/**
 * Welcome (V4 sharp-edge dashboard hero)
 *
 * Layout: Getting Started tabs + Welcome card hero row, Changelog + ProAds row,
 * a block-section row (the plugin's blocks), and four help cards along the
 * bottom. Ported to match the Advanced Post Block V4 dashboard.
 */
const Welcome = (props) => {
    const {
        name,
        version,
        slug,
        isPremium,
        media,
        pages,
        startButton,
        primaryCtaLabel,
        tagline,
        layouts,
        layoutsLabel,
        gettingStartedTabs,
        helpItems,
        children,
        site,
        currentUser
    } = props;

    const { thumbnail, video, isYoutube } = media || {};

    const [showVideo, setShowVideo] = useState(false);

    const firstName = currentUser?.name ? currentUser.name.split(/\s+/)[0] : '';

    const resolvedCta = primaryCtaLabel || __('Get Started', 'business-card-block');
    const resolvedLayoutsLabel = layoutsLabel || __('Layouts', 'business-card-block');

    const resolvedTagline = (() => {
        const fallback = sprintf(
            /* translators: %s: the plugin name. */
            __('Build faster in WordPress with %s — no code required.', 'business-card-block'),
            name || __('this plugin', 'business-card-block')
        );
        const template = tagline || fallback;
        return template.replace('{firstName}', firstName);
    })();

    const resolvedHelpItems = helpItems || defaultHelpItems({ slug, name });

    return <div className='bp3dWelcomeLayout bp3dWelcomeLayoutV3'>
        <div className='bp3dHeroRow'>
            <GettingStartedTabs pages={pages} tabs={gettingStartedTabs} />

            <div className='bp3dWelcomeCard bPlDashboardCard'>
                <div className='bp3dWelcomeCardBody'>
                    <div className='bp3dWelcomeStatusRow'>
                        <span className='bp3dWelcomeStatus'>
                            <span className='bp3dWelcomeStatusDot' aria-hidden='true' />
                            {__('Plugin active', 'business-card-block')}
                        </span>

                        <span className={`bp3dWelcomePlan ${isPremium ? 'isPro' : 'isFree'}`}>
                            {isPremium && <CrownIcon />}
                            {isPremium ? __('Pro Plan', 'business-card-block') : __('Free Plan', 'business-card-block')}
                        </span>

                        {version && <span className='bp3dWelcomeVer'>
                            {sprintf(
                                /* translators: %s: the plugin version number. */
                                __('v%s', 'business-card-block'),
                                version
                            )}
                        </span>}
                    </div>

                    {name && <h2>{sprintf(
                        /* translators: %s: the plugin name. */
                        __('Welcome to %s', 'business-card-block'),
                        name
                    )}</h2>}

                    <p className='bp3dWelcomeTagline'>
                        {firstName ? <>{__('Hi', 'business-card-block')} <strong>{firstName}</strong>, {resolvedTagline}</> : resolvedTagline}
                    </p>

                    {thumbnail && <div className='bp3dWelcomeBanner'>
                        <img src={thumbnail} alt={name} />

                        {video && <button className='playButton' onClick={() => setShowVideo(true)} aria-label={__('Play product walkthrough', 'business-card-block')}>
                            {playIcon}
                        </button>}

                        {video && <span className='bp3dWelcomeBannerCaption'>{__('Watch quick start · 2 min', 'business-card-block')}</span>}
                    </div>}

                    {layouts?.length > 0 && <div className='bp3dWelcomeFormats'>
                        <span className='bp3dWelcomeFormatsLabel'>{resolvedLayoutsLabel}</span>
                        {layouts.map((f) => <span key={f} className='bp3dWelcomeFormat'>{f}</span>)}
                    </div>}

                    <div className='bp3dWelcomeButtons'>
                        {startButton?.url && startButton?.label && <Button
                            className='bp3dWelcomeBtn bp3dWelcomeBtnPrimary'
                            href={site?.url ? `${site.url}/${startButton.url}` : startButton.url}
                            target='_blank'
                            rel='noopener noreferrer'
                        >
                            <PlusIcon />
                            {resolvedCta}
                        </Button>}

                        <Button className='bp3dWelcomeBtn bp3dWelcomeBtnSecondary' href='#/demos'>
                            <GridIcon />
                            {__('View Demos', 'business-card-block')}
                        </Button>

                        {!isPremium && <a className='bp3dWelcomeBtnGhost' href='#pricing'>
                            <CrownIcon />
                            {__('Upgrade to Pro', 'business-card-block')}
                            <ArrowRightIcon />
                        </a>}
                    </div>
                </div>
            </div>
        </div>

        <div className='bp3dExtraRow'>
            <BlocksCard {...props} seeAllLink='#/blocks' />
            {children}
        </div>

        <div className='bp3dContentRow'>
            <Changelog {...props} />
            {!isPremium && <ProBanner
                title={sprintf(
                    /* translators: %s: the plugin name. */
                    __('Get more with %s Pro', 'business-card-block'),
                    props.name
                )}
                buttonLabel={__('View Pricing Plan', 'business-card-block')}
                imageAlt={sprintf(
                    /* translators: %s: the plugin name. */
                    __('%s Pro features', 'business-card-block'),
                    props.name
                )}
                proFeatures={props.proFeatures}
                media={props.media}
            />}
        </div>

        <div className='bp3dHelpRow'>
            {resolvedHelpItems.map((item, index) => item.link && <div key={index} className='bp3dHelpCard bPlDashboardCard'>
                {item.image && <figure>
                    <img src={item.image} alt={item.title} />
                </figure>}

                <h4>{item.title} {item.titleIcon}</h4>

                <p>{item.description}</p>

                <Button href={item.link} target='_blank' rel='noopener noreferrer'>{item.linkText}</Button>
            </div>)}
        </div>

        {showVideo && video && <div className='bPlVideoModal'>
            <div className='bPlVideoModalContent'>
                <button className='closeModal' onClick={() => setShowVideo(false)} aria-label={__('Close video', 'business-card-block')}>
                    {closeIcon}
                </button>

                {isYoutube ? <iframe
                    key={video}
                    src={getYoutubeEmbedSrc(video)}
                    title={__('Product walkthrough', 'business-card-block')}
                    frameBorder={0}
                    allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                    allowFullScreen
                /> : <video key={video} src={video} autoPlay controls playsInline />}
            </div>

            <div className='bPlVideoModalOverlay' onClick={() => setShowVideo(false)} />
        </div>}
    </div>;
};

export default withSelect((select) => {
    const core = select('core');
    return {
        site: core.getSite?.(),
        currentUser: core.getCurrentUser?.()
    };
})(Welcome);
