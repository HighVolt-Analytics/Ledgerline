import { useCallback, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import VideoCard from '../ui/VideoCard';
import VideoPopup from '../ui/VideoPopup';
import { demoPoster, interactiveDemos, playbackSrc, videos } from '../../data/videos';
import '../../fuse-home.css';

const FALLBACK_POSTER =
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=960&h=600&q=80';

/** All product videos and interactive demos. The open item lives in ?play=<kind>:<slug>, so it can be linked to. */
export default function VideoLibrary() {
  const [params, setParams] = useSearchParams();
  const [kind, slug] = (params.get('play') || '').split(':');
  const active = (kind === 'demo' ? interactiveDemos : videos).find((item) => item.slug === slug && playbackSrc(item));
  const { hash } = useLocation();

  useEffect(() => {
    if (hash === '#interactive-demos') document.getElementById('interactive-demos')?.scrollIntoView();
  }, [hash]);

  const close = useCallback(() => setParams({ tab: 'videos' }, { replace: true }), [setParams]);
  const select = (item, itemKind) =>
    setParams({ tab: 'videos', play: `${itemKind}:${item.slug}` }, { replace: true });

  return (
    <div className="fh-library is-embedded">
      <div className="fh-library-block">
        <h2>Videos</h2>
        <div className="fh-library-grid">
          {videos.map((video) => (
            <VideoCard
              key={video.slug}
              title={video.title}
              info={video.info}
              image={video.image}
              alt={video.alt}
              isOn={kind !== 'demo' && active === video}
              href={video.embed ? undefined : video.href}
              onClick={() => select(video, 'video')}
            />
          ))}
        </div>
      </div>

      <div className="fh-library-block" id="interactive-demos">
        <h2>Interactive demos</h2>
        <div className="fh-library-grid">
          {interactiveDemos.map((demo) => (
            <VideoCard
              key={demo.slug}
              title={demo.title}
              info={demo.info}
              image={demo.image || demoPoster(demo.id)}
              isOn={active === demo}
              onClick={() => select(demo, 'demo')}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = FALLBACK_POSTER;
              }}
            />
          ))}
        </div>
      </div>

      {active ? (
        <VideoPopup title={active.title} src={playbackSrc(active)} poster={active.image} onClose={close} />
      ) : null}
    </div>
  );
}
