import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";

import useReveal, { revealClass } from "../hooks/useReveal";
import { getGalleryItems } from "../api/gallery";
import { resolveUploadUrl } from "../api/uploads";
import { useLocalized } from "../i18n/localized";
import { parseVideoUrl, embedSrc, embedThumbnail } from "../utils/video";

function VideoSlide({ url, active, onEnded, single }) {
  const { t } = useTranslation();
  const videoRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const parsed = parseVideoUrl(url);

  // O atributo autoPlay só conta quando o <video> é criado. Como o carrossel reutiliza os
  // mesmos elementos ao rodar, é preciso mandar tocar/pausar sempre que o slide activo muda.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true; // o React nem sempre aplica "muted" ao DOM; sem isto o browser bloqueia o autoplay

    if (active) {
      const playing = video.play();
      if (playing && typeof playing.catch === "function") {
        playing.catch(() => {});
      }
    } else {
      video.pause();
    }
  }, [active, url]);

  if (parsed.kind !== "file") {
    const thumb = embedThumbnail(parsed);
    return active ? (
      <iframe
        className="ibtm-carousel-video ibtm-carousel-embed"
        src={embedSrc(parsed)}
        title="video"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        loading="lazy"
      />
    ) : (
      <div
        className="ibtm-carousel-video ibtm-carousel-embed-thumb"
        style={thumb ? { backgroundImage: `url(${thumb})` } : undefined}
      />
    );
  }

  if (failed) {
    return (
      <div className="ibtm-carousel-video ibtm-carousel-video-error">
        {active ? t("gallery.videoError") : null}
      </div>
    );
  }

  // "#t=0.1" faz o Safari/iOS mostrar o primeiro fotograma como miniatura
  const src = resolveUploadUrl(parsed.src);

  return (
    <video
      ref={videoRef}
      className="ibtm-carousel-video"
      src={`${src}#t=0.1`}
      muted
      loop={single}
      playsInline
      preload="metadata"
      controls={active}
      onEnded={onEnded}
      onError={() => setFailed(true)}
    />
  );
}

function GalleryCarousel({ items, isVideo }) {
  const { t } = useTranslation();
  const L = useLocalized();
  const [order, setOrder] = useState(() => items.map((_, index) => index));
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setOrder(items.map((_, index) => index));
  }, [items]);

  const next = () => setOrder((current) => [...current.slice(1), current[0]]);
  const prev = () => setOrder((current) => [current[current.length - 1], ...current.slice(0, -1)]);

  useEffect(() => {
    // Nos vídeos o carrossel não roda sozinho a cada 2 s (cortava o vídeo a meio):
    // avança quando o vídeo acaba (ver onEnded) ou quando a pessoa carrega nas setas.
    if (isVideo || isPaused || items.length < 2) return undefined;

    const timer = setInterval(next, 2000);
    return () => clearInterval(timer);
  }, [isPaused, items, isVideo]);

  if (items.length === 0) {
    return (
      <div className="ibtm-gallery-empty">
        {isVideo ? t("gallery.emptyVideos") : t("gallery.emptyPhotos")}
      </div>
    );
  }

  return (
    <div
      className="ibtm-carousel-wrap"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="ibtm-carousel">
        <div className="ibtm-carousel-slide">
          {order.map((itemIndex, position) => {
            const item = items[itemIndex];
            const posClass =
              position <= 4 ? `ibtm-carousel-pos${position}` : "ibtm-carousel-rest";
            const mediaUrl = resolveUploadUrl(item.mediaUrl);

            // com um só item não há 'posição 1': o destaque é a posição 0
            const featured = items.length < 2 ? 0 : 1;
            const parsedVideo = isVideo ? parseVideoUrl(item.mediaUrl) : null;
            const thumbStyle = isVideo ? undefined : { backgroundImage: `url(${mediaUrl})` };

            return (
              <div
                key={item.id}
                className={`ibtm-carousel-item ${posClass}`}
                style={thumbStyle}
              >
                {isVideo && (
                  <VideoSlide
                    url={item.mediaUrl}
                    active={position === featured}
                    single={items.length < 2}
                    onEnded={parsedVideo && parsedVideo.kind === "file" ? next : undefined}
                  />
                )}

                {position === featured && (
                  <div className="ibtm-carousel-content">
                    <div className="ibtm-carousel-name">{L(item, "title")}</div>
                    <div className="ibtm-carousel-des">{L(item, "description")}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="ibtm-carousel-buttons">
        <button type="button" className="ibtm-carousel-btn" onClick={prev} aria-label={t("gallery.prevAria")}>
          <ChevronLeft size={17} />
        </button>
        <button type="button" className="ibtm-carousel-btn" onClick={next} aria-label={t("gallery.nextAria")}>
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
}

export default function Gallery() {
  const { t } = useTranslation();
  const [tab, setTab] = useState("photos");
  const [headRef, headVisible] = useReveal();
  const [carouselRef, carouselVisible] = useReveal();
  const [items, setItems] = useState([]);

  useEffect(() => {
    getGalleryItems()
      .then((data) => setItems(data))
      .catch(() => {
      });
  }, []);

  const photos = items.filter((item) => item.type === "PHOTO");
  const videos = items.filter((item) => item.type === "VIDEO");

  return (
    <section className="ibtm-gallery" id="galeria">
      <div ref={headRef} className={revealClass("ibtm-gallery-head", headVisible)}>
        <p className="ibtm-section-eyebrow">{t("gallery.eyebrow")}</p>

        <div className="ibtm-gallery-tabs">
          <button
            type="button"
            className={`ibtm-gallery-tab ${tab === "photos" ? "ibtm-is-active" : ""}`}
            onClick={() => setTab("photos")}
          >
            {t("gallery.photos")}
          </button>
          <button
            type="button"
            className={`ibtm-gallery-tab ${tab === "videos" ? "ibtm-is-active" : ""}`}
            onClick={() => setTab("videos")}
          >
            {t("gallery.videos")}
          </button>
        </div>
      </div>

      <div ref={carouselRef} className={revealClass("", carouselVisible)}>
        {tab === "photos" ? (
          <GalleryCarousel items={photos} isVideo={false} key="photos" />
        ) : (
          <GalleryCarousel items={videos} isVideo key="videos" />
        )}
      </div>
    </section>
  );
}