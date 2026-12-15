import type { ReactNode } from "react";

type CatalogOverlayProps = {
  children: ReactNode;
  onClose: () => void;
};

/** Full-screen backdrop that closes its panel when the empty area around it is pressed. */
export function CatalogOverlay({ children, onClose }: CatalogOverlayProps) {
  return (
    <div
      className="bakery-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </div>
  );
}
