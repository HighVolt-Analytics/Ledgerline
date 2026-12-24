import { Play } from 'lucide-react';

/** With `href` the card opens that page in a new tab; otherwise it calls `onClick`. */
export default function VideoCard({
  title,
  info,
  image,
  alt = '',
  isOn = false,
  href,
  onClick,
  onError,
  playSize = 16,
}) {
  const className = `fh-video-card${isOn ? ' is-on' : ''}`;
  const content = (
    <>
      <span className="fh-video-thumb">
        <img src={image} alt={alt} onError={onError} />
        <span className="fh-video-play" aria-hidden="true">
          <Play size={playSize} fill="currentColor" strokeWidth={0} />
        </span>
      </span>
      <h3>{title}</h3>
      {info ? <p>{info}</p> : null}
    </>
  );

  if (href) {
    return (
      <a className={className} href={href} target="_blank" rel="noopener noreferrer">
        {content}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }

  return (
    <button className={className} type="button" onClick={onClick}>
      {content}
    </button>
  );
}
