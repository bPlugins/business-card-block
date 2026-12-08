import ImageWrapper from "./ImageWrapper";

const AvatarComponent = ({ attributes }) => {
  const { avatar, name, showAvatar } = attributes;

  if (!showAvatar) return null;

  // Fallback to initials if image is missing but name exists
  if (!avatar?.url && name) {
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const mask = avatar?.mask || 'circle';
    const size = avatar?.size || 80;

    const style = {
      width: `${size}px`,
      height: `${size}px`,
      fontSize: `${size * 0.35}px`
    };

    return (
      <div
        className={`bcb-image-wrapper bcb-image-avatar mask-${mask} fallback-initials`}
        style={style}
      >
        <span className="initials-text">{initials}</span>
      </div>
    );
  }

  if (!avatar?.url) return null;

  return <ImageWrapper src={avatar?.url} alt={name} type="avatar" attributes={attributes} />;
};

export default AvatarComponent;
