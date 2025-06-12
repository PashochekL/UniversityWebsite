import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../../token/refresh";
import styles from "./Profile.module.css";
import LanguageSelector from "../../components/Language/Language";
import avatarPlaceholder from "../../assets/avatar.svg";
import EducationBlock from "./EducationBlock";
import WorkBlock from "./WorkBlock";
import AvatarUploader from "./AvatarUploader";
import MySidebar from "../../components/Sidebar/sidebar";

interface Avatar {
  id: string;
  name: string;
  extension: string;
  size: number;
}

interface Citizenship {
  id: string;
  name: string;
  code: string;
}

interface Contact {
  value: string;
  type: string;
}

interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  patronymic?: string;
  birthDate?: string;
  gender?: string;
  avatar?: Avatar;
  citizenship?: Citizenship;
  address?: string;
  contacts?: Contact[];
  userTypes?: string[];
  snils?: string;
}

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

interface StudentProfileData {
  id: string;
  educationEntries: EducationEntry[];
}

interface Department {
  id: string;
  name: string;
  parentId: string;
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

interface EmployeeProfileData {
  id: string;
  experience: Experience[];
  posts: Post[];
}

const Profile: React.FC = () => {
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [studentData, setStudentData] = useState<StudentProfileData | null>(null);
  const [employeeData, setEmployeeData] = useState<EmployeeProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [openEducationIds, setOpenEducationIds] = useState<Set<string>>(new Set());
  const [openWorkIds, setOpenWorkIds] = useState<Set<string>>(new Set());

  const [collapsed, setCollapsed] = useState(true);

  const offsetLeft = collapsed ? 82 : 49;

  const headerWidth = collapsed ? "1600px" : "1450px";

  const toggleOpenEducationId = (id: string) => {
    setOpenEducationIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const toggleOpenWorkId = (id: string) => {
    setOpenWorkIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get<UserProfile>("/api/Profile");
      setProfile(res.data);

      const types = res.data.userTypes || [];

      if (types.length === 1) {
        localStorage.setItem("userCategory", types[0]);
      } else if (types.length > 1) {
        localStorage.setItem("userCategory", "ForAll");
      } else {
        localStorage.removeItem("userCategory");
      }

      if (types.includes("Student")) setActiveTab("education");
      if (types.includes("Employee")) setActiveTab("work");

      if (types.includes("Student") && types.includes("Employee")) {
        const [studentRes, employeeRes] = await Promise.all([
          api.get<StudentProfileData>("/api/Profile/student"),
          api.get<EmployeeProfileData>("/api/Profile/employee"),
        ]);
        setStudentData(studentRes.data);
        setEmployeeData(employeeRes.data);
      } else if (types.includes("Student")) {
        const studentRes = await api.get<StudentProfileData>("/api/Profile/student");
        setStudentData(studentRes.data);
      } else if (types.includes("Employee")) {
        const employeeRes = await api.get<EmployeeProfileData>("/api/Profile/employee");
        setEmployeeData(employeeRes.data);
      }
    } catch (err) {
      setError(t("profile.errorLoadingProfile") || "Ошибка при загрузке профиля");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUploadSuccess = async (fileId: string) => {
    try {
      await api.put("/api/Profile/avatar", { fileId });
      await fetchProfile();
    } catch (err) {
      console.error(t("profile.avatarUpdateError") || "Ошибка обновления аватара:", err);
    }
  };

  if (loading) return <div>{t("profile.loading")}</div>;
  if (error) return <div>{error}</div>;

  const types = profile?.userTypes || [];
  const showEducation = types.includes("Student");
  const showWork = types.includes("Employee");

  const phones = profile?.contacts?.filter((c) => c.type.toLowerCase() === "phone") || [];
  const emails = profile?.contacts?.filter((c) => c.type.toLowerCase() === "email") || [];

  return (
    <div style={{ width: "100%", height: "100%", overflow: "hidden", display: "flex" }}>
      <MySidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div
        className={styles.pageContainer}
        style={{
          display: "flex",
          flexDirection: "column",
          paddingLeft: offsetLeft,
          paddingRight: 32,
          transition: "padding-left 0.3s ease",
        }}
      >
        <div className={styles.headerWrapper} style={{ marginTop: 49, width: headerWidth, transition: "width 0.3s ease" }}>
          <div className={styles.header}>
            <h1 className={styles.headerText}>{t("profile.profile")}</h1>
            <div className={styles.languageContainer}>
              <LanguageSelector />
            </div>
          </div>
        </div>

        <div className={styles.content}>
          <div className={styles.leftWrapper}>
            <div className={styles.imageSection}>
              <AvatarUploader
                currentAvatarUrl={
                  profile?.avatar
                    ? `https://lk-stud.api.kreosoft.space/api/Files/${profile.avatar.id}`
                    : avatarPlaceholder
                }
                onUploadSuccess={handleUploadSuccess}
              />
            </div>

            <div className={styles.leftSection}>
              <div className={styles.infoSection}>
                <h3>{t("profile.personalData")}</h3>
                <div className={styles.infoRow}>
                  <div className={styles.innerRow}>
                    <label>{t("profile.gender")}</label>
                    <span>{profile?.gender || "–"}</span>
                  </div>
                </div>
                <div className={styles.infoRow}>
                  <div className={styles.innerRow}>
                    <label>{t("profile.birthDate")}</label>
                    <span>{profile?.birthDate ? new Date(profile.birthDate).toLocaleDateString() : "–"}</span>
                  </div>
                </div>
                <div className={styles.infoRow}>
                  <div className={styles.innerRow}>
                    <label>{t("profile.citizenship")}</label>
                    <span>{profile?.citizenship?.name || "–"}</span>
                  </div>
                </div>
                <div className={styles.infoRow}>
                  <div className={styles.innerRow}>
                    <label>{t("profile.snils")}</label>
                    <span>{profile?.snils || "–"}</span>
                  </div>
                </div>
                <div className={styles.infoRow}>
                  <div className={styles.innerRow}>
                    <label>{t("profile.email")}</label>
                    <span>{profile?.email || "–"}</span>
                  </div>
                </div>
              </div>

              <div className={styles.contactsSection}>
                <h3>{t("profile.contacts")}</h3>
                <div className={styles.contactRow}>
                  <div className={styles.innerRow}>
                    <label>{t("profile.phone")}</label>
                    <span>{phones[0]?.value || "–"}</span>
                  </div>
                </div>
                <div className={styles.contactRow}>
                  <div className={styles.innerRow}>
                    <label>{t("profile.phone2")}</label>
                    <span>{phones[1]?.value || "–"}</span>
                  </div>
                </div>
                <div className={styles.contactRow}>
                  <div className={styles.innerRow}>
                    <label>{t("profile.additionalEmail")}</label>
                    <span>{emails[0]?.value || "–"}</span>
                  </div>
                </div>
                <div className={styles.contactRow}>
                  <div className={styles.innerRow}>
                    <label>{t("profile.address")}</label>
                    <span>{profile?.address || "–"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className={styles.rightSectionWrapper}
            style={{ width: collapsed ? "1007px" : "878px", transition: "width 0.3s ease" }}
          >
            <div className={styles.userFullName}>
              {profile?.lastName} {profile?.firstName} {profile?.patronymic}
            </div>

            <div className={styles.rightSection}>
              <div className={styles.tabButtons}>
                {showEducation && (
                  <div
                    className={`${styles.tabButton} ${activeTab === "education" ? styles.active : styles.inactive}`}
                    onClick={() => setActiveTab("education")}
                  >
                    {t("profile.education")}
                  </div>
                )}
                {showWork && (
                  <div
                    className={`${styles.tabButton} ${activeTab === "work" ? styles.active : styles.inactive}`}
                    onClick={() => setActiveTab("work")}
                  >
                    {t("profile.work")}
                  </div>
                )}
              </div>

              <div className={styles.dynamicContent}>
                {activeTab === "education" && showEducation && studentData && (
                  <EducationBlock
                    educationEntries={studentData.educationEntries}
                    openIds={openEducationIds}
                    toggleOpen={toggleOpenEducationId}
                    collapsed={collapsed}
                  />
                )}
                {activeTab === "work" && showWork && employeeData && (
                  <WorkBlock
                    experience={Array.isArray(employeeData.experience) ? employeeData.experience : []}
                    posts={employeeData.posts || []}
                    openIds={openWorkIds}
                    toggleOpen={toggleOpenWorkId}
                    collapsed={collapsed}
                  />
                )}
                {!showEducation && !showWork && <div>{t("profile.tabsMissing")}</div>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
