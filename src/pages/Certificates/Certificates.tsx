import React, { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import styles from "./Certificates.module.css";
import api from "../../token/refresh";
import MenuMini from "../../assets/MenuMini.svg";
import Vector from "../../assets/Vector.svg";
import VectorReverse from "../../assets/VectorReverse.svg";
import {
  fetchProfile,
  fetchStudentProfile,
  fetchEmployeeProfile,
  fetchCertificates,
} from "./apiCertificates";
import StudentCertificates from "./StudentCertificates";
import StudentEducation from "./StudentEducation";
import EmployeeCertificates from "./EmployeeCertificates";
import EmployeeWork from "./EmployeeWork";
import CustomSelect from "../../components/CustomSelect/CustomSelect";

const Certificates = () => {
  const { t } = useTranslation();

  useEffect(() => {
    const style = document.createElement("style");
    style.type = "text/css";
    style.id = "override-language-selector-styles";

    style.innerHTML = `
      ._languageDropdown_pmz79_1 {
        width: 47px !important;
      }
      ._dropbtn_pmz79_17 span {
        display: none !important;
      }
      ._dropbtn_pmz79_17 {
        width: 34px !important;
        justify-content: center !important;
        padding: 0 !important;
        margin-top: 57px !important;
        margin-bottom: 16px !important;
        height: 24px !important;
        display: flex !important;
        align-items: center !important;
      }
      ._dropbtn_pmz79_17 img:nth-of-type(1) {
        width: 34px !important;
        height: 20px !important;
        margin: 0 !important;
        object-fit: contain !important;
      }
      ._dropbtn_pmz79_17:focus img:nth-of-type(1),
      ._dropbtn_pmz79_17:active img:nth-of-type(1),
      ._dropbtn_pmz79_17[aria-expanded="true"] img:nth-of-type(1) {
        width: 34px !important;
        height: 20px !important;
      }
      ._vector_pmz79_11 {
        display: inline !important;
        width: 8px !important;
        height: 4px !important;
        margin-left: 8px !important;
        margin-right: 12px !important;
      }
      ._dropdownContent_pmz79_93 {
        position: absolute !important;
        width: 54px !important;
        padding: 0 !important;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1) !important;
        border-radius: 8px !important;
        background: #F9F9F9 !important;
        transform: translateX(0) !important;
        right: 3px !important;
        z-index: 10000;
      }
      ._dropdownContent_pmz79_93 span {
        display: none !important;
      }
      ._item_pmz79_121 {
        justify-content: center !important;
        align-items: center !important;
        padding-left: 8px !important;
        padding-right: 8px !important;
        margin: 6px 11px !important;
        width: 34px !important;
        box-sizing: border-box !important;
      }
      ._item_pmz79_54 {
        justify-content: center !important;
        align-items: center !important;
        padding: 8px 0 !important;
        margin: 6px 11px !important;
        width: 34px !important;
      }
      ._item_pmz79_54 img {
        margin: 0 auto !important;
        width: 34px !important;
        height: 20px !important;
      }
      hr {
        width: 34px !important;
        margin: 0 auto !important;
      }
    `;

    document.head.appendChild(style);

    return () => {
      const el = document.getElementById("override-language-selector-styles");
      if (el) document.head.removeChild(el);
    };
  }, []);

  const [collapsed, setCollapsed] = useState(true);
  const [activeTab, setActiveTab] = useState<"Student" | "Employee">("Student");

  useEffect(() => {
    console.log("activeTab changed:", activeTab);
  }, [activeTab]);

  const [userTypes, setUserTypes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [selectedEducationId, setSelectedEducationId] = useState<string | null>(null);
  const [studentCertificates, setStudentCertificates] = useState<any[]>([]);

  const [employeeProfile, setEmployeeProfile] = useState<any>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [employeeCertificates, setEmployeeCertificates] = useState<any[]>([]);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        const profile = await fetchProfile();
        const userTypesFromProfile: string[] = profile.userTypes || [];
        setUserTypes(userTypesFromProfile);

        if (userTypesFromProfile.length === 1) {
          setActiveTab(userTypesFromProfile[0] === "Student" ? "Student" : "Employee");
        } else {
          setActiveTab("Student");
        }

        if (userTypesFromProfile.includes("Student")) {
          const studentProfileData = await fetchStudentProfile();
          setStudentProfile(studentProfileData);

          if (
            studentProfileData.educationEntries &&
            studentProfileData.educationEntries.length > 0 &&
            !selectedEducationId
          ) {
            setSelectedEducationId(studentProfileData.educationEntries[0].id);
          }
        } else {
          setStudentProfile(null);
          setSelectedEducationId(null);
          setStudentCertificates([]);
        }

        if (userTypesFromProfile.includes("Employee")) {
          const employeeProfileData = await fetchEmployeeProfile();
          setEmployeeProfile(employeeProfileData);

          if (
            employeeProfileData.posts &&
            employeeProfileData.posts.length > 0 &&
            !selectedPostId
          ) {
            setSelectedPostId(employeeProfileData.posts[0].id);
          }
        } else {
          setEmployeeProfile(null);
          setSelectedPostId(null);
          setEmployeeCertificates([]);
        }
      } catch (error) {
        console.error("Ошибка при загрузке профиля:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const loadStudentCertificates = useCallback(async () => {
    if (!selectedEducationId) return;
    setLoading(true);
    try {
      const certs = await fetchCertificates("Student", selectedEducationId);
      setStudentCertificates(certs);
    } catch (error) {
      console.error("Ошибка при загрузке справок студента:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedEducationId]);

  const loadEmployeeCertificates = useCallback(async () => {
    if (!selectedPostId) return;
    setLoading(true);
    try {
      const certs = await fetchCertificates("Employee", selectedPostId);
      setEmployeeCertificates(certs);
    } catch (error) {
      console.error("Ошибка при загрузке справок сотрудника:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedPostId]);

  useEffect(() => {
    loadStudentCertificates();
  }, [loadStudentCertificates]);

  useEffect(() => {
    loadEmployeeCertificates();
  }, [loadEmployeeCertificates]);

  useEffect(() => {
    if (activeTab === "Student") {
      loadStudentCertificates();
    } else if (activeTab === "Employee") {
      loadEmployeeCertificates();
    }
  }, [activeTab, loadStudentCertificates, loadEmployeeCertificates]);

  useEffect(() => {
    console.log("activeTab changed:", activeTab);
    if (activeTab === "Student") {
      if (studentProfile?.educationEntries?.length) {
        setSelectedEducationId(studentProfile.educationEntries[0].id);
      } else {
        setSelectedEducationId(null);
      }
    } else if (activeTab === "Employee") {
      if (employeeProfile?.posts?.length) {
        setSelectedPostId(employeeProfile.posts[0].id);
      } else {
        setSelectedPostId(null);
      }
    }
  }, [activeTab, studentProfile, employeeProfile]);

  const orderCertificate = async (body: {
    type?: string;
    staffType?: string;
    userType: string;
    educationEntryId?: string;
    employeePostId?: string;
    receiveType: string;
  }) => {
    try {
      await api.post("/api/Certificates", body);

      if (body.userType === "Student") {
        await loadStudentCertificates();
      } else if (body.userType === "Employee") {
        await loadEmployeeCertificates();
      }
    } catch (error) {
      console.error("Ошибка при заказе справки", error);
      throw error;
    }
  };

  const handleSidebarOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setSidebarOpen(false);
      setCollapsed(true);
    }
  };

  const handleSidebarCollapseChange = (newCollapsed: boolean) => {
    if (windowWidth < 1200) {
      if (newCollapsed) {
        setSidebarOpen(false);
        setCollapsed(true);
      } else {
        setSidebarOpen(true);
        setCollapsed(false);
      }
    } else {
      setCollapsed(newCollapsed);
    }
  };

  const sidebarWidth = collapsed ? 118 : 280;
  const leftOffset = windowWidth >= 1000 ? sidebarWidth + 16 : 134;

  const mainContentStyle =
    windowWidth >= 1200
      ? {
          marginLeft: leftOffset,
          width: `calc(93% - ${leftOffset}px)`,
          transition: "margin-left 0.3s ease, width 0.3s ease",
          position: "absolute" as const,
        }
      : {
          margin: "0 auto",
          width: "80%",
          transition: "margin-left 0.3s ease, width 0.3s ease",
          position: "relative" as const,
          top: "auto",
        };

  return (
    <div className={styles.appContainer}>
      {windowWidth < 1200 && sidebarOpen && (
        <div
          className={styles.sidebarWrapper}
          onClick={handleSidebarOverlayClick}
          style={{ cursor: "pointer" }}
        >
          <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
        </div>
      )}

      {windowWidth >= 1200 && (
        <div className={styles.sidebarWrapper}>
          <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
        </div>
      )}

      <div className={styles.mainContent} style={mainContentStyle}>
        <header className={styles.header}>
          {windowWidth < 1200 && (
            <>
              <button
                className={styles.menuButton}
                onClick={() => {
                  setSidebarOpen(true);
                  setCollapsed(false);
                }}
                aria-label="Toggle sidebar"
              >
                <img src={MenuMini} alt="Menu" />
              </button>
              <div className={styles.languageSelectorWrapper}>
                <LanguageSelector />
              </div>
            </>
          )}

          {windowWidth >= 1200 && (
            <>
              <h1 className={styles.headerTitle}>{t("certificates.title")}</h1>
              <LanguageSelector />
            </>
          )}
        </header>

        {windowWidth < 1200 && (
          <>
            <div className={styles.headerWrapper}>
              <div className={styles.breadcrumbWrapper}>
                <div className={styles.predTitle}>{t("certificates.title")}</div>
                <div className={styles.breadcrumbRow}>
                  <span className={styles.titleWrapper}>{t("certificates.breadcrumbHome")}</span>
                  <span className={styles.breadcrumbSeparator}> / </span>
                  <span className={`${styles.titleWrapper} ${styles.active}`}>
                    {t("certificates.breadcrumbCurrent")}
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.middlePodHeader}>{t("certificates.orderCertificate")}</div>
          </>
        )}

        {windowWidth >= 1200 && (
          <>
            <nav className={styles.breadcrumb}>
              <span className={styles.breadcrumbItem}>{t("certificates.breadcrumbHome")}</span>
              <span className={styles.breadcrumbSeparator}> / </span>
              <span className={`${styles.breadcrumbItem} ${styles.active}`}>
                {t("certificates.breadcrumbCurrent")}
              </span>
            </nav>
            <div className={styles.orderHeader}>{t("certificates.orderCertificate")}</div>
          </>
        )}

        {windowWidth < 900 && userTypes.length > 1 && (
          <div className={styles.mobileUserTypeSelectWrapper}>
            <label
              htmlFor="mobileUserTypeSelect"
              className={styles.mobileUserTypeLabel}
            >
              {t("certificates.selectUserType")}
            </label>
            <CustomSelect
              id="mobileUserTypeSelect"
              ariaLabel={t("certificates.selectUserType")}
              value={activeTab}
              onChange={(val) => setActiveTab(val as "Student" | "Employee")}
              options={[
                { value: "Student", label: t("certificates.tabs.student") },
                { value: "Employee", label: t("certificates.tabs.employee") },
              ]}
              openArrow={Vector}
              closeArrow={VectorReverse}
            />
          </div>
        )}

        {windowWidth >= 900 && userTypes.length > 1 ? (
          <div className={styles.contentWrapper}>
            <div className={styles.sidePanel}>
              <div className={styles.sidePanelContent}>
                {["Student", "Employee"].map((tabKey) => (
                  <div
                    key={tabKey}
                    className={`${styles.sidePanelItem} ${activeTab === tabKey ? styles.active : ""}`}
                    onClick={() => setActiveTab(tabKey as "Student" | "Employee")}
                  >
                    {tabKey === "Student"
                      ? t("certificates.tabs.student")
                      : t("certificates.tabs.employee")}
                  </div>
                ))}
              </div>
            </div>

            <main className={styles.orderBody}>
              {loading && <p>{t("certificates.loading") || "Загрузка..."}</p>}
              {!loading && (
                <>
                  {activeTab === "Student" && userTypes.includes("Student") && (
                    <>
                      <StudentEducation
                        educationEntries={studentProfile?.educationEntries || []}
                        loading={loading}
                        selectedEducationId={selectedEducationId}
                        onSelectEducation={setSelectedEducationId}
                        onOrderCertificate={orderCertificate}
                        userType="Student"
                        educationEntryId={selectedEducationId || ""}
                        employeePostId={studentProfile?.id || ""}
                      />
                      <StudentCertificates certificates={studentCertificates} loading={loading} />
                    </>
                  )}

                  {activeTab === "Employee" && userTypes.includes("Employee") && (
                    <>
                      <EmployeeWork
                        employeeProfile={employeeProfile}
                        loading={loading}
                        selectedPostId={selectedPostId}
                        onSelectPostId={setSelectedPostId}
                        onOrderCertificate={orderCertificate}
                        userType="Employee"
                        postId={selectedPostId || ""}
                      />
                      <EmployeeCertificates certificates={employeeCertificates} loading={loading} />
                    </>
                  )}
                </>
              )}
            </main>
          </div>
        ) : (
          <>
            {windowWidth >= 900 && userTypes.length > 1 && (
              <div className={styles.sidePanel}>
                <div className={styles.sidePanelContent}>
                  {["Student", "Employee"].map((tabKey) => (
                    <div
                      key={tabKey}
                      className={`${styles.sidePanelItem} ${activeTab === tabKey ? styles.active : ""}`}
                      onClick={() => setActiveTab(tabKey as "Student" | "Employee")}
                    >
                      {tabKey === "Student"
                        ? t("certificates.tabs.student")
                        : t("certificates.tabs.employee")}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <main className={styles.orderBody}>
              {loading && <p>{t("certificates.loading") || "Загрузка..."}</p>}
              {!loading && (
                <>
                  {activeTab === "Student" && userTypes.includes("Student") && (
                    <>
                      <StudentEducation
                        educationEntries={studentProfile?.educationEntries || []}
                        loading={loading}
                        selectedEducationId={selectedEducationId}
                        onSelectEducation={setSelectedEducationId}
                        onOrderCertificate={orderCertificate}
                        userType="Student"
                        educationEntryId={selectedEducationId || ""}
                        employeePostId={studentProfile?.id || ""}
                      />
                      <StudentCertificates certificates={studentCertificates} loading={loading} />
                    </>
                  )}

                  {activeTab === "Employee" && userTypes.includes("Employee") && (
                    <>
                      <EmployeeWork
                        employeeProfile={employeeProfile}
                        loading={loading}
                        selectedPostId={selectedPostId}
                        onSelectPostId={setSelectedPostId}
                        onOrderCertificate={orderCertificate}
                        userType="Employee"
                        postId={selectedPostId || ""}
                      />
                      <EmployeeCertificates certificates={employeeCertificates} loading={loading} />
                    </>
                  )}
                </>
              )}
            </main>
          </>
        )}
      </div>
    </div>
  );
};

export default Certificates;
