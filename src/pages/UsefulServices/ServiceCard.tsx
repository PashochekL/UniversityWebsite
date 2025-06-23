import React from "react";
import styles from "./ServiceCard.module.css";
import VectorRightAngle from "../../assets/pagesSelector/VectorRightAngle.svg";
import { useTranslation } from "react-i18next";

function useIsMobile600() {
  const [isMobile, setIsMobile] = React.useState(
    typeof window !== "undefined" ? window.innerWidth <= 600 : false
  );
  React.useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 600);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return isMobile;
}

interface ServiceCardProps {
  title: string;
  imageSrc: string;
  descriptionTop: string;
  descriptionBottomHeader: string;
  descriptionBottom: string;
  linkUrl: string;
  collapsed: boolean;
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  title,
  imageSrc,
  descriptionTop,
  descriptionBottomHeader,
  descriptionBottom,
  linkUrl,
  collapsed
}) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile600();

  if (isMobile) {
    return (
      <div className={styles.card}>
        <div className={styles.cardInner}>
          <div className={styles.cardContent}>
            <img
              src={imageSrc}
              alt={title}
              className={styles.cardImage}
              width={175}
              height={75}
            />
            <div className={styles.cardTitle}>{title}</div>
            <div className={styles.cardText}>
              <div className={styles.cardTextTop}>{descriptionTop}</div>
              <div className={styles.cardTextBottom}>
                <div className={styles.cardTextBottomHeader}>
                  {t("usefulservice.termsOfDistribution")}
                </div>
                <div className={styles.cardTextBottomText}>
                  {descriptionBottomHeader}
                </div>
              </div>
            </div>
            <a
              href={linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.cardButton}
            >
              <span className={styles.buttonText}>
                {t("usefulservice.goToSite", "Перейти на сайт")}
              </span>
              <img
                src={VectorRightAngle}
                alt=""
                className={styles.buttonIcon}
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <div className={styles.cardInner}>
        <div className={styles.cardHeader}>
          <div className={styles.cardTitle}>{title}</div>
          <a
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.cardButton}
          >
            <span className={styles.buttonText}>
              {t("usefulservice.goToSite", "Перейти на сайт")}
            </span>
            <img
              src={VectorRightAngle}
              alt=""
              className={styles.buttonIcon}
              aria-hidden="true"
            />
          </a>
        </div>
        <div className={styles.cardContent}>
          <img
            src={imageSrc}
            alt={title}
            className={styles.cardImage}
            width={175}
            height={75}
          />
          <div className={styles.cardText}>
            <div className={styles.cardTextTop}>{descriptionTop}</div>
            <div className={styles.cardTextBottom}>
              <div className={styles.cardTextBottomHeader}>
                {t("usefulservice.termsOfDistribution")}
              </div>
              <div className={styles.cardTextBottomText}>
                {descriptionBottomHeader}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;
