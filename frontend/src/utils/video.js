/**
 * Descobre que tipo de vídeo é um endereço guardado na galeria:
 *  - YouTube (youtube.com/watch?v=…, youtu.be/…, /shorts/…, /embed/…)
 *  - Vimeo   (vimeo.com/123456)
 *  - ficheiro directo (.mp4, .webm, ou um upload do próprio site em /uploads/…)
 */
export function parseVideoUrl(url) {
  if (!url) return { kind: "file", src: "" };

  const youtube = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  if (youtube) {
    return { kind: "youtube", id: youtube[1] };
  }

  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) {
    return { kind: "vimeo", id: vimeo[1] };
  }

  return { kind: "file", src: url };
}

export function isExternalEmbed(url) {
  const parsed = parseVideoUrl(url);
  return parsed.kind === "youtube" || parsed.kind === "vimeo";
}

export function embedSrc(parsed) {
  if (parsed.kind === "youtube") {
    return `https://www.youtube-nocookie.com/embed/${parsed.id}?autoplay=1&mute=1&rel=0&playsinline=1`;
  }
  if (parsed.kind === "vimeo") {
    return `https://player.vimeo.com/video/${parsed.id}?autoplay=1&muted=1&playsinline=1`;
  }
  return "";
}

export function embedThumbnail(parsed) {
  if (parsed.kind === "youtube") {
    return `https://i.ytimg.com/vi/${parsed.id}/hqdefault.jpg`;
  }
  return null;
}
