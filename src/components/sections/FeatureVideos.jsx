import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import VideoCard from '../ui/VideoCard';
import VideoPopup from '../ui/VideoPopup';
import { featureVideos } from '../../data/videos';
import '../../fuse-home.css';

/** Product feature videos. The open one lives in ?play=<slug>, so it can be linked to. */
export default function FeatureVideos() {
  const [params, setParams] = useSearchParams();
  const active = featureVideos.find((video) => video.slug === params.get('play'));
  const close = useCallback(() => setParams({ tab: 'product-features' }, { replace: true }), [setParams]);

  return (
    <div className="fh-library is-embedded is-features">
      <div className="fh-library-block">
        <h2>Product features</h2>
        <div className="fh-library-grid">
          {featureVideos.map((video) => (
            <VideoCard
              key={video.slug}
              title={video.title}
              info={video.info}
              image={video.image}
              isOn={active === video}
              onClick={() => setParams({ tab: 'product-features', play: video.slug }, { replace: true })}
            />
          ))}
        </div>
      </div>

      {active ? <VideoPopup title={active.title} src={active.embed} onClose={close} /> : null}
    </div>
  );
}
