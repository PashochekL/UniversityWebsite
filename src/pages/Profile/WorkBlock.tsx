import React from "react";
import Vector from "../../assets/Vector.svg";
import VectorReverse from "../../assets/VectorReverse.svg";
import styles from "./WorkBlock.module.css";
import { useTranslation } from "react-i18next";

interface Department {
  id: string;
  name: string;
  email: string;
}

interface PostType {
  id: string;
  name: string;
}

interface PostName {
  id: string;
  name: string;
}

interface Post {
  id: string;
  rate: number;
  departments: Department[];
  postType: PostType;
  postName: PostName;
  dateStart: string;
  dateEnd: string;
  employmentType: string;
}

interface Experience {
  id: string;
  years: number;
  months: number;
  type: string;
}

interface Props {
  experience: Experience[];
  posts: Post[];
  openIds: Set<string>;
  toggleOpen: (id: string) => void;
  collapsed: boolean;
}

const WorkBlock: React.FC<Props> = ({ experience, posts, openIds, toggleOpen, collapsed }) => {
  const { t } = useTranslation();

  const experienceOpen = openIds.has("experience");

  const commonExperience = experience.find(exp => exp.type === "Common");
  const pedagogicalExperience = experience.find(exp => exp.type === "Pedagogical");

  const dynamicWidth = collapsed ? "943px" : "814px";

  return (
    <div className={styles.container} style={{ width: dynamicWidth }}>
      <div className={styles.entry}>
        <div
          className={styles.header}
          style={{ width: dynamicWidth }}
          onClick={() => toggleOpen("experience")}
        >
          <div className={styles.headerLeft}>{t("profile.workBlock.experience")}</div>
          <img
            src={experienceOpen ? VectorReverse : Vector}
            alt={experienceOpen ? t("profile.workBlock.collapse") : t("profile.workBlock.expand")}
            className={styles.arrow}
          />
        </div>
        {experienceOpen && (
          <div className={styles.content} style={{ width: dynamicWidth }}>
            <div className={styles.row}>
              <div className={styles.col}>
                <div className={styles.label}>{t("profile.workBlock.commonExperience")}</div>
                <div className={styles.value}>
                  {commonExperience ? `${commonExperience.years} года ${commonExperience.months} месяцев` : "-"}
                </div>
              </div>
              <div className={styles.col}>
                <div className={styles.label}>{t("profile.workBlock.pedagogicalExperience")}</div>
                <div className={styles.value}>
                  {pedagogicalExperience ? `${pedagogicalExperience.years} года ${pedagogicalExperience.months} месяцев` : "-"}
                </div>
              </div>
            </div>
            <div className={styles.rowSingle}>
              <div className={styles.label}>{t("profile.workBlock.currentWorkExperience")}</div>
              <div className={styles.value}>-</div>
            </div>
          </div>
        )}
      </div>

      {posts.map((post) => {
        const isOpen = openIds.has(post.id);
        return (
          <div key={post.id} className={styles.entry}>
            <div
              className={styles.header}
              style={{ width: dynamicWidth }}
              onClick={() => toggleOpen(post.id)}
            >
              <div className={styles.headerLeft}>{post.postName.name}</div>
              <img
                src={isOpen ? VectorReverse : Vector}
                alt={isOpen ? t("profile.workBlock.collapse") : t("profile.workBlock.expand")}
                className={styles.arrow}
              />
            </div>
            {isOpen && (
              <div className={styles.content} style={{ width: dynamicWidth }}>
                <div className={styles.row}>
                  <div className={styles.col}>
                    <div className={styles.label}>{t("profile.workBlock.employmentType")}</div>
                    <div className={styles.value}>{post.employmentType}</div>
                  </div>
                  <div className={styles.col}>
                    <div className={styles.label}>{t("profile.workBlock.rate")}</div>
                    <div className={styles.value}>{post.rate}</div>
                  </div>
                </div>

                <div className={styles.rowSingle}>
                  <div className={styles.label}>{t("profile.workBlock.workPlace")}</div>
                  <div className={styles.value}>
                    {post.departments.map((dep) => dep.name).join(", ")}
                  </div>
                </div>

                <div className={styles.rowSingle}>
                  <div className={styles.label}>{t("profile.workBlock.postType")}</div>
                  <div className={styles.value}>{post.postType.name}</div>
                </div>

                <div className={styles.row}>
                  <div className={styles.col}>
                    <div className={styles.label}>{t("profile.workBlock.dateStart")}</div>
                    <div className={styles.value}>
                      {new Date(post.dateStart).toLocaleDateString()}
                    </div>
                  </div>
                  <div className={styles.col}>
                    <div className={styles.label}>{t("profile.workBlock.dateEnd")}</div>
                    <div className={styles.value}>
                      {new Date(post.dateEnd).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default WorkBlock;
