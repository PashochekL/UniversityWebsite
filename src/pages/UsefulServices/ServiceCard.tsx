import React from "react";
import styles from "./ServiceCard.module.css";
import VectorRightAngle from "../../assets/pagesSelector/VectorRightAngle.svg";
import { useTranslation } from "react-i18next";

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
  const cardWidth = 1232 - (collapsed ? 0 : 163);
  const cardIner = 1184 - (collapsed ? 0 : 164);
  const cardText = 993 - (collapsed ? 0 : 164);

  return (
    <div className={styles.card}
      style={{ width: cardWidth, transition: 'all 0.3s ease' }}
    >
      <div className={styles.cardInner}
        style={{ width: cardIner, transition: 'all 0.3s ease' }}
      >
        <div className={styles.cardHeader}
          style={{ width: cardIner, transition: 'all 0.3s ease' }}
        >
          <div className={styles.cardTitle}>{title}</div>
          <a
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.cardButton}
          >
            <span className={styles.buttonText}>{t("usefulservice.goToSite", "Перейти на сайт")}</span>
            <img
              src={VectorRightAngle}
              alt=""
              className={styles.buttonIcon}
              aria-hidden="true"
            />
          </a>
        </div>
        <div className={styles.cardContent}
          style={{ width: cardIner, transition: 'all 0.3s ease' }}
        >
          <img
            src={imageSrc}
            alt={title}
            className={styles.cardImage}
            width={175}
            height={75}
          />
          <div className={styles.cardText}
            style={{ width: cardText, transition: 'all 0.3s ease' }}
          >
            <div className={styles.cardTextTop}
              style={{ width: cardText, transition: 'all 0.3s ease' }}
            >{descriptionTop}</div>
            <div className={styles.cardTextBottom}
              style={{ width: cardText, transition: 'all 0.3s ease' }}
            >
              <div className={styles.cardTextBottomHeader}
                style={{ width: cardText, transition: 'all 0.3s ease' }}
              >
                {descriptionBottomHeader || t("usefulservice.termsOfDistribution")}
              </div>
              <div className={styles.cardTextBottomText}>{descriptionBottom}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;
