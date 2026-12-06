import { useEffect, useState } from "react";

import useReveal, { revealClass } from "../hooks/useReveal";
import { getPageBlocks } from "../api/pageBlocks";
import { useLocalized } from "../i18n/localized";
import { resolveUploadUrl } from "../api/uploads";
import { resolveAboutCardIcon } from "../config/aboutCardIcons";

function BlockMedia({ block }) {
  const url = resolveUploadUrl(block.mediaUrl);
  if (!block.mediaUrl) return null;

  return (
    <div className="ibtm-dynblock-media">
      {block.mediaType === "VIDEO" ? (
        <video src={url} controls />
      ) : (
        <img src={url} alt="" />
      )}
    </div>
  );
}

function BlockText({ block }) {
  const L = useLocalized();
  const eyebrow = L(block, "eyebrow");
  const title = L(block, "title");
  const text = L(block, "text");

  return (
    <div className="ibtm-dynblock-text">
      {eyebrow && <p className="ibtm-section-eyebrow">{eyebrow}</p>}
      {title && <h2 className="ibtm-section-title">{title}</h2>}
      {text && <p className="ibtm-dynblock-body">{text}</p>}
    </div>
  );
}

function DynamicBlock({ block }) {
  const L = useLocalized();
  const [ref, visible] = useReveal();

  return (
    <section className={`ibtm-dynblock ${block.lightText ? "ibtm-dynblock-light-text" : ""}`} style={{ background: block.background }}>
      <div ref={ref} className={revealClass("ibtm-dynblock-inner", visible)}>
        {block.layout === "SIMPLE" && <BlockText block={block} />}

        {block.layout === "SPLIT_LEFT" && (
          <div className="ibtm-dynblock-split">
            <BlockMedia block={block} />
            <BlockText block={block} />
          </div>
        )}

        {block.layout === "SPLIT_RIGHT" && (
          <div className="ibtm-dynblock-split ibtm-dynblock-split-reverse">
            <BlockText block={block} />
            <BlockMedia block={block} />
          </div>
        )}

        {block.layout === "CARDS" && (
          <>
            <BlockText block={block} />

            <div className="ibtm-dynblock-cards">
              {block.cards.map((card, index) => (
                <div key={card.id} className="ibtm-dynblock-card">
                  {card.imageUrl ? (
                    <span className="ibtm-about-card-image">
                      <img src={resolveUploadUrl(card.imageUrl)} alt="" />
                    </span>
                  ) : (
                    <span className="ibtm-about-card-icon">
                      {(() => {
                        const Icon = resolveAboutCardIcon(card.icon, index);
                        return <Icon size={20} />;
                      })()}
                    </span>
                  )}
                  <h4>{L(card, "title")}</h4>
                  <p>{L(card, "text")}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default function DynamicBlocks() {
  const [blocks, setBlocks] = useState([]);

  useEffect(() => {
    getPageBlocks()
      .then(setBlocks)
      .catch(() => {
      });
  }, []);

  if (blocks.length === 0) return null;

  return (
    <>
      {blocks.map((block) => (
        <DynamicBlock key={block.id} block={block} />
      ))}
    </>
  );
}
