import React, { useState, useCallback, useRef, useEffect } from "react";
import Cropper from "react-easy-crop";
import styles from "./AvatarUploader.module.css";
import getCroppedImg from "./CropImage";
import api from "../../token/refresh";
import { useTranslation } from "react-i18next";

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Props {
  currentAvatarUrl: string | null;
  onUploadSuccess: (fileId: string) => void;
}

const AvatarUploader: React.FC<Props> = ({
  currentAvatarUrl,
  onUploadSuccess,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [minZoom, setMinZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const onSelectFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setImageSrc(reader.result as string);
        setShowCropper(true);
        setCrop({ x: 0, y: 0 });
      });
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (!imageSrc) return;

    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      const cropperSize = 600;
      const zoomX = cropperSize / img.width;
      const zoomY = cropperSize / img.height;
      const computedMinZoom = Math.min(zoomX, zoomY);

      setMinZoom(computedMinZoom);
      setZoom(computedMinZoom);
      setCrop({ x: 0, y: 0 });
    };
  }, [imageSrc]);

  const onCropComplete = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const uploadCroppedImage = async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    try {
      setLoading(true);
      const croppedImageBlob = await getCroppedImg(imageSrc, croppedAreaPixels);

      const formData = new FormData();
      formData.append("file", croppedImageBlob, "avatar.png");

      const response = await api.post("/api/Files", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const fileId = (response.data as { id: string }).id;

      console.log("Загруженный файл ID:", fileId);

      onUploadSuccess(fileId);

      setShowCropper(false);
      setImageSrc(null);
    } catch (error) {
      console.error("Ошибка загрузки:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <img
        src={currentAvatarUrl || "/default-avatar.png"}
        alt="avatar"
        className={styles.avatarImage}
        onClick={() => inputRef.current?.click()}
        style={{ cursor: "pointer" }}
      />
      <input
        type="file"
        accept="image/*"
        ref={inputRef}
        onChange={onSelectFile}
        style={{ display: "none" }}
      />

      {showCropper && imageSrc && (
        <>
          <div
            className={styles.cropperOverlay}
            onClick={() => setShowCropper(false)}
            title="Закрыть"
          />
          <div className={styles.cropperContainer}>
            <div className={styles.cropperWrapper}>
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
                cropShape="rect"
                showGrid={true}
                minZoom={minZoom}
                maxZoom={3}
                restrictPosition={false}
              />
            </div>
            <div className={styles.controls}>
              <input
                type="range"
                min={minZoom}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                style={{ width: "40%" }}
              />
              <button onClick={() => setShowCropper(false)} disabled={loading}>
                {t("common.cancel", "Отмена")}
              </button>
              <button onClick={uploadCroppedImage} disabled={loading}>
                {loading ? t("common.loading", "Загрузка...") : t("common.save", "Сохранить")}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default AvatarUploader;
