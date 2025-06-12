import React from "react";
import Vector from "../../assets/Vector.svg";
import VectorReverse from "../../assets/VectorReverse.svg";
import styles from "./EducationBlock.module.css";
import { useTranslation } from "react-i18next";

interface IdName {
  id: string;
  name: string;
}

interface EducationEntry {
  id: string;
  faculty: IdName;
  group: IdName;
  educationStatus: IdName;
  educationBase: IdName;
  educationDirection: IdName;
  educationProfile: IdName;
  educationQualification: IdName;
  educationLevel: IdName;
  educationForm: IdName;
  educationYears: IdName;
  creditBooknumber: string;
  course: number;
  admissionYear: number;
}

interface Props {
  educationEntries: EducationEntry[];
  openIds: Set<string>;
  toggleOpen: (id: string) => void;
  collapsed: boolean;
}

const EducationBlock: React.FC<Props> = ({ educationEntries, openIds, toggleOpen, collapsed }) => {
  const { t } = useTranslation();

  const dynamicWidth = collapsed ? "943px" : "814px";

  const getStatusName = (status: string) => {
    if (status === "Является студентом") {
      return t("profile.educationBlock.studentStatus");
    }
    return t("profile.educationBlock.graduateStatus");
  };

  return (
    <div className={styles.container} style={{ width: dynamicWidth }}>
      {educationEntries.map((entry) => {
        const isOpen = openIds.has(entry.id);
        const endYear = entry.educationYears.name.split(" - ").pop();

        return (
          <div key={entry.id} className={styles.entry}>
            <div className={styles.header} style={{ width: dynamicWidth }} onClick={() => toggleOpen(entry.id)}>
              <div className={styles.headerLeft}>{entry.educationLevel.name}</div>
              <div className={styles.headerRight}>{getStatusName(entry.educationStatus.name)}</div>
              <img
                src={isOpen ? VectorReverse : Vector}
                alt={isOpen ? t("profile.educationBlock.collapse") : t("profile.educationBlock.expand")}
                className={styles.arrow}
              />
            </div>

            {isOpen && (
              <div className={styles.content} style={{ width: dynamicWidth }}>
                <div className={styles.row}>
                  <div className={styles.col}>
                    <div className={styles.label}>{t("profile.educationBlock.yearsOfStudy")}</div>
                    <div className={styles.value}>
                      {entry.admissionYear} - {endYear}
                    </div>
                  </div>
                  <div className={styles.col}>
                    <div className={styles.label}>{t("profile.educationBlock.creditBookNumber")}</div>
                    <div className={styles.value}>{entry.creditBooknumber}</div>
                  </div>
                </div>

                <div className={styles.row}>
                  <div className={styles.col}>
                    <div className={styles.label}>{t("profile.educationBlock.educationForm")}</div>
                    <div className={styles.value}>{entry.educationForm.name}</div>
                  </div>
                  <div className={styles.col}>
                    <div className={styles.label}>{t("profile.educationBlock.base")}</div>
                    <div className={styles.value}>{entry.educationBase.name}</div>
                  </div>
                </div>

                <div className={styles.rowSingle}>
                  <div className={styles.label}>{t("profile.educationBlock.faculty")}</div>
                  <div className={styles.value}>{entry.faculty.name}</div>
                </div>

                <div className={styles.rowSingle}>
                  <div className={styles.label}>{t("profile.educationBlock.direction")}</div>
                  <div className={styles.value}>{entry.educationDirection.name}</div>
                </div>

                <div className={styles.rowSingle}>
                  <div className={styles.label}>{t("profile.educationBlock.profile")}</div>
                  <div className={styles.value}>{entry.educationProfile.name}</div>
                </div>

                <div className={styles.rowSingle}>
                  <div className={styles.label}>{t("profile.educationBlock.course")}</div>
                  <div className={styles.value}>{entry.course}</div>
                </div>

                <div className={styles.rowSingle}>
                  <div className={styles.label}>{t("profile.educationBlock.group")}</div>
                  <div className={styles.value}>{entry.group.name}</div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default EducationBlock;
