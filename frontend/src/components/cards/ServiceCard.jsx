import React from "react";

export const ServiceCard = ({ card, Icon, imageUrl, isActive, onSelect, onHover, onLeave }) => {
  return (
    <div
      id={`card-${card.id}`}
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`neumorph-card ${isActive ? "neumorph-inset" : "neumorph-raised"}`}
    >
      <div className={`card-icon-box ${isActive ? "icon-inset" : "icon-raised"}`}>
        {imageUrl ? (
          <img src={imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
        ) : (
          <Icon size={20} color="#2b3a70" strokeWidth={2.2} />
        )}
      </div>

      <h3 className="card-title">{card.title}</h3>
      <p className="card-description">{card.description}</p>
    </div>
  );
};
