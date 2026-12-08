import React from 'react';
import ImageWrapper from "./ImageWrapper";

const LogoComponent = ({ attributes }) => {
  const { logo, businessCard, showLogo } = attributes;
  
  if (!showLogo || !logo?.url) return null;

  const classes = [
    logo.monochrome ? 'is-monochrome' : '',
  ].filter(Boolean).join(' ');

  return (
    <ImageWrapper 
      src={logo?.url} 
      alt={businessCard?.company || "Company Logo"} 
      type="logo" 
      attributes={attributes} 
      className={classes} 
    />
  );
};

export default LogoComponent;
