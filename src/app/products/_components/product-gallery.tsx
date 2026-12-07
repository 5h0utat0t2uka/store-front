"use client";

import { useId, useRef, useState } from "react";
import { CarouselTrack } from "@/components/carousel/track";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import { ShopifyImage } from "@/components/image/shopify";
import { PRODUCT_HERO_SIZES } from "@/styles/image-sizes";
import styles from "./product-gallery.module.css";

type GalleryImage = { src: string; alt: string };

export function ProductGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const dialogId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const hasGallery = images.length > 1;

  function renderImage(image: GalleryImage | undefined, index: number) {
    const isMain = index === 0;
    return (
      <>
        {/*<ShopifyImage
          className={styles.image}
          src={image?.src ?? "/placehold.svg"}
          alt={image?.alt ?? `${title}（商品画像なし）`}
          fill
          sizes={isMain ? PRODUCT_HERO_SIZES : "auto"}
          loading={isMain ? "eager" : "lazy"}
          fetchPriority={isMain && image ? "high" : "auto"}
        />*/}

        {image && (
          <>
            <ShopifyImage
              className={styles.image}
              src={image.src}
              alt={image.alt ?? `${title}`}
              fill
              sizes={isMain ? PRODUCT_HERO_SIZES : "auto"}
              loading={isMain ? "eager" : "lazy"}
              fetchPriority={isMain ? "high" : "auto"}
            />
            <button
              type="button"
              className={styles.zoom}
              aria-label={`${title}の商品画像 ${index + 1} を拡大`}
              aria-haspopup="dialog"
              aria-controls={dialogId}
              {...{ commandfor: dialogId, command: "show-modal" }}
              onClick={(event) => {
                // 閉じたときに、クリックした画像のボタンへフォーカスを戻す。
                event.currentTarget.focus({ preventScroll: true });
                setSelectedImage(image);
              }}
            />
          </>
        )}
      </>
    );
  }

  return (
    <section className={styles.images} aria-label="商品画像">
      {hasGallery ? (
        <CarouselTrack className={styles.track} markersClassName={styles.markers}>
          {images.map((image, index) => (
            <li className={styles.frame} key={image.src}>
              {renderImage(image, index)}
            </li>
          ))}
        </CarouselTrack>
      ) : (
        <div className={styles.frame}>{renderImage(images[0], 0)}</div>
      )}
      {images.length > 0 && (
        <LightDismissDialog
          id={dialogId}
          ref={dialogRef}
          className={styles.dialog}
          aria-label={`${title}の商品画像を拡大表示`}
          onClose={(event) => {
            if (!event.currentTarget.open) setSelectedImage(null);
          }}
        >
          {selectedImage && (
            <ShopifyImage className={styles.image} {...selectedImage} fill sizes="80vmin" loading="eager" />
          )}
          <form method="dialog" className={styles.close}>
            {/*<button type="submit">閉じる</button>*/}
            <button type="submit" aria-label="閉じる">
              <svg role="img" aria-hidden="true" width={20} height={20} viewBox="0 0 24 24">
                <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}>
                  <path d="m5 5 14 14"></path>
                  <path d="M19 5 5 19"></path>
                </g>
              </svg>
            </button>
          </form>
        </LightDismissDialog>
      )}
    </section>
  );
}
