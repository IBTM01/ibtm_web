import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";

import useReveal, { revealClass } from "../hooks/useReveal";
import { getGalleryItems } from "../api/gallery";
import { resolveUploadUrl } from "../api/uploads";

/*
    Carrossel 3D — a ordem que já tínhamos, agora a ler os itens do
    backend (getGalleryItems) em vez de listas fixas no código.
    Fotos usam imagem de fundo; vídeos usam mesmo um <video>, que só
    se reproduz enquanto estiver na posição em destaque (pos1).
*/
function GalleryCarousel({ items, isVideo }) {
  const { t } = useTranslation();
  const [order, setOrder] = useState(() => items.map((_, index) => index));
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setOrder(items.map((_, index) => index));
  }, [items]);

  const next = () => setOrder((current) => [...current.slice(1), current[0]]);
  const prev = () => setOrder((current) => [current[current.length - 1], ...current.slice(0, -1)]);

  // Auto-animação: avança sozinho a cada 4s, e pausa enquanto o
  // cursor estiver em cima do carrossel (para dar tempo de ver/ler).
  useEffect(() => {
    if (isPaused || items.length < 2) return undefined;

    const timer = setInterval(next, 2000);
    return () => clearInterval(timer);
  }, [isPaused, items]);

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

            return (
              <div
                key={item.id}
                className={`ibtm-carousel-item ${posClass}`}
                style={isVideo ? undefined : { backgroundImage: `url(${mediaUrl})` }}
              >
                {isVideo && (
                  <video
                    className="ibtm-carousel-video"
                    src={mediaUrl}
                    muted
                    loop
                    playsInline
                    autoPlay={position === 1}
                  />
                )}

                {position === 1 && (
                  <div className="ibtm-carousel-content">
                    <div className="ibtm-carousel-name">{item.title}</div>
                    <div className="ibtm-carousel-des">{item.description}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* botões fora da caixa das imagens — assim o hover das imagens
          nunca os cobre */}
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
        // Backend indisponível — a galeria fica vazia (com a
        // mensagem de "ainda sem fotos/vídeos"), sem rebentar.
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