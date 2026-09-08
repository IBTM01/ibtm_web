import { useEffect, useRef, useState } from "react";

// Aparece com um fade + slight slide-up assim que entra no ecrã, uma
// única vez — usar em conjunto com a classe "ibtm-reveal" (App.css).
// Ex: const [ref, visible] = useReveal();
//     <div ref={ref} className={revealClass("minha-classe", visible)}>
export default function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return [ref, visible];
}

// Ajudante para montar a classe final — sempre "ibtm-reveal", mais a
// classe base pedida, mais "ibtm-in" quando já visível.
export function revealClass(base, visible) {
  return `ibtm-reveal ${base ? base + " " : ""}${visible ? "ibtm-in" : ""}`.trim();
}
