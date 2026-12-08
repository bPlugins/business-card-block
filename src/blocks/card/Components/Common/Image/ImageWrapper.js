import React from 'react';
import { IMAGE_FEATURES } from "../../../../../utils/constants";

const ImageWrapper = ({ 
  src, 
  alt = "", 
  type = 'avatar', // 'avatar' or 'logo'
  attributes, 
  className = "" 
}) => {
  const { avatar, logo } = attributes;
  // Backward compatibility: ensure we have safe defaults if attributes are missing
  const config = (type === 'avatar' ? avatar : logo) || {};
  
  if (!src) return null;

  const mask = config.mask || (type === 'avatar' ? IMAGE_FEATURES.DEFAULTS.MASK : 'none');
  const shadow = config.shadow || (type === 'avatar' ? IMAGE_FEATURES.DEFAULTS.SHADOW : 'none');
  const hoverEffect = config.hoverEffect || (type === 'avatar' ? IMAGE_FEATURES.DEFAULTS.HOVER_EFFECT : 'none');
  const size = config.size || (type === 'avatar' ? 80 : 40);

  const classes = [
    'bcb-image-wrapper',
    `bcb-image-${type}`,
    mask && mask !== 'none' ? `mask-${mask}` : '',
    shadow && shadow !== 'none' ? `shadow-${shadow}` : '',
    hoverEffect && hoverEffect !== 'none' ? `hover-${hoverEffect}` : '',
    className
  ].filter(Boolean).join(' ');

  const style = {
    '--bcb-image-size': `${size}px`,
    width: `${size}px`,
    height: (mask && mask !== 'none') || type === 'avatar' ? `${size}px` : 'auto',
  };

  return (
    <div className={classes} style={style}>
      <img src={src} alt={alt} />
    </div>
  );
};

export default ImageWrapper;
