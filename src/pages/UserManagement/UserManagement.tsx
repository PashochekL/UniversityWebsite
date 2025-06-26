import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import Button from "../../components/Button/Button";
import Glass from "../../assets/Glass.svg";
import MenuMini from "../../assets/MenuMini.svg";
import CardsIcon from "../../assets/CardsIcon.svg";
import VectorLeft from "../../assets/pagesSelector/VectorLeft.svg";
import VectorRight from "../../assets/pagesSelector/VectorRight.svg";
import PageSelector from "../../components/PageSelector/PageSelector";
import api from "../../token/refresh";
import styles from "./UserManagement.module.css";
import { useTranslation } from "react-i18next";

const RUSSIAN_ALPHABET = [
  "А", "Б", "В", "Г", "Д", "Е", "Ё", "Ж", "З", "И", "Й", "К", "Л", "М", "Н",
  "О", "П", "Р", "С", "Т", "У", "Ф", "Х", "Ц", "Ч", "Ш", "Щ", "Ъ", "Ы", "Ь",
  "Э", "Ю", "Я"
];

const MAX_PAGE_SIZE = 9;

interface User {
  id: string;
  email: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  birthDate: string;
}

interface ApiResponse {
  results: User[];
  metaData: {
    pageCount: number;
    totalItemCount: number;
    pageNumber: number;
    pageSize: number;
  };
}

const UserManagement: React.FC = () => {
  const [collapsed, setCollapsed] = useState(true);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [alphabetOpen, setAlphabetOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<"menu" | "cards">("menu");
  const [users, setUsers] = useState<User[]>([]);
  const [pageCount, setPageCount] = useState(1);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  const [searchParams, setSearchParams] = useSearchParams();

  const getInitialPage = () => {
    const urlPage = Number(searchParams.get("page") || "1");
    return urlPage > 0 ? urlPage : 1;
  };

  const getInitialPageSize = () => {
    const urlPageSize = Number(searchParams.get("pageSize") || MAX_PAGE_SIZE);
    if (isNaN(urlPageSize) || urlPageSize < 1) return MAX_PAGE_SIZE;
    return Math.min(urlPageSize, MAX_PAGE_SIZE);
  };

  const [currentPage, setCurrentPage] = useState(getInitialPage());
  const [pageSize, setPageSize] = useState(getInitialPageSize());

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    params.set("page", currentPage.toString());
    params.set("pageSize", pageSize.toString());
    setSearchParams(params, { replace: true });
  }, [currentPage, pageSize]);

  useEffect(() => {
    if (pageSize > MAX_PAGE_SIZE) setPageSize(MAX_PAGE_SIZE);
  }, [pageSize]);

  const alphabetRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!alphabetOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (alphabetRef.current && !alphabetRef.current.contains(event.target as Node)) {
        setAlphabetOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [alphabetOpen]);

  useEffect(() => {
    fetchUsers();
  }, [currentPage, pageSize, selectedLetter]);

  const fetchUsers = async () => {
    try {
      const params: any = {
        page: currentPage,
        pageSize: pageSize,
      };
      if (selectedLetter) {
        params.filterLastName = selectedLetter;
      }
      const resp = await api.get<ApiResponse>("/api/User/list", { params });
      setUsers(resp.data.results);
      setPageCount(resp.data.metaData.pageCount || 1);

      if (resp.data.results.length === 0 && currentPage > 1) {
        setCurrentPage(1);
      }
    } catch (err) {
      setUsers([]);
      setPageCount(1);
    }
  };

  const handleSearch = async () => {
    try {
      const params = {
        name: searchText,
        page: 1,
        pageSize: pageSize,
      };
      const resp = await api.get<ApiResponse>("/api/User/list", { params });
      setUsers(resp.data.results);
      setPageCount(resp.data.metaData.pageCount || 1);
      setCurrentPage(1);
      setSelectedLetter(null);
    } catch (err) {
      setUsers([]);
      setPageCount(1);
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
      setSidebarOpen(!newCollapsed);
      setCollapsed(newCollapsed);
    } else {
      setCollapsed(newCollapsed);
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
  };

  const handleLetterClick = (letter: string) => {
    setSelectedLetter(letter);
    setCurrentPage(1);
  };

  return (
    <div className={styles.pageWrapper}>
      {windowWidth < 1200 && sidebarOpen && (
        <div className={styles.sidebarOverlay} onClick={handleSidebarOverlayClick}>
          <div className={styles.sidebarMobile}>
            <MySidebar collapsed={collapsed} setCollapsed={handleSidebarCollapseChange} />
          </div>
        </div>
      )}
      {windowWidth >= 1200 && (
        <div className={styles.sidebarContainer}>
          <MySidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        </div>
      )}

      <div className={styles.content}>
        <div className={styles.header}>
          {windowWidth < 1200 ? (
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
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          ) : (
            <>
              <div className={styles.headerTitle}>{t("usermanagement.title")}</div>
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          )}
        </div>

        <div className={styles.breadcrumb}>
          <span
            className={styles.breadcrumbLink}
            onClick={() => navigate("/events")}
            style={{ cursor: "pointer" }}
          >
            {t("usermanagement.breadcrumbHome")}
          </span>
          <span className={styles.breadcrumbDivider}>/</span>
          <span
            className={styles.breadcrumbLink}
            onClick={() => navigate("/admin")}
            style={{ cursor: "pointer" }}
          >
            {t("usermanagement.title")}
          </span>
          <span className={styles.breadcrumbDivider}>/</span>
          <span className={styles.breadcrumbActive}>
            {t("usermanagement.breadcrumbCurrent")}
          </span>
        </div>

        <div className={styles.searchBarArea}>
          <div className={styles.searchInputWrapper}>
            <img src={Glass} alt={t("usermanagement.search")} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t("usermanagement.searchPlaceholder")}
            />
          </div>
          <Button
            className={styles.searchButton}
            type="button"
            onClick={handleSearch}
          >
            {t("usermanagement.searchButton")}
          </Button>
        </div>
        <div className={styles.alphabetBarArea}>
          <div
            className={styles.alphabetSelector}
            ref={alphabetRef}
            tabIndex={0}
            onClick={() => setAlphabetOpen((prev) => !prev)}
          >
            <img src={VectorLeft} alt="<" className={styles.vectorIcon} />
            <span className={styles.alphabetText}>
              {alphabetOpen ? (
                <div className={styles.alphabetLetters}>
                  {RUSSIAN_ALPHABET.map((letter) => (
                    <span
                      key={letter}
                      className={`${styles.letter} ${selectedLetter === letter ? styles.selectedLetter : ""}`}
                      onClick={e => {
                        e.stopPropagation();
                        handleLetterClick(letter);
                      }}
                    >
                      {letter}
                    </span>
                  ))}
                </div>
              ) : (
                <>А&nbsp;—&nbsp;Я</>
              )}
            </span>
            <img src={VectorRight} alt=">" className={styles.vectorIcon} />
          </div>

          <div className={styles.iconsRight}>
            <img
              src={MenuMini}
              alt="Menu view"
              className={`${styles.modeIcon} ${selectedIcon === "menu" ? styles.activeModeIcon : ""}`}
              onClick={() => setSelectedIcon("menu")}
            />
            <img
              src={CardsIcon}
              alt="Cards view"
              className={`${styles.modeIcon} ${selectedIcon === "cards" ? styles.activeModeIcon : ""}`}
              onClick={() => setSelectedIcon("cards")}
            />
          </div>
        </div>

        <div className={styles.mainArea}>
          {selectedIcon === "menu" ? (
            <div className={styles.usersListArea}>
              {users.length === 0 ? (
                <div className={styles.noUsers}>{t("usermanagement.notFound")}</div>
              ) : (
                users.map((user) => (
                  <div
                    className={styles.userCard}
                    key={user.id}
                    onClick={() => navigate(`/admin/users/${user.id}`)}
                    tabIndex={0}
                    onKeyDown={e => { if (e.key === 'Enter') navigate(`/admin/users/${user.id}`); }}
                    style={{ cursor: "pointer" }}
                  >
                    <div className={styles.userCardMain}>
                      <div className={styles.userNameBlock}>
                        <span className={styles.userName}>
                          {user.lastName} {user.firstName} {user.patronymic}
                        </span>
                      </div>
                    </div>
                    <div className={styles.userCardDetails}>
                      <div className={styles.userDetailRow}>
                        <span className={styles.userDetailLabel}>
                          {t("usermanagement.birthDate")}&nbsp;
                        </span>
                        <span className={styles.userDetailValue}>{formatDate(user.birthDate)}</span>
                      </div>
                      <div className={styles.userDetailRow}>
                        <span className={styles.userDetailLabel}>
                          {t("usermanagement.email")}&nbsp;
                        </span>
                        <span className={styles.userDetailValue}>{user.email}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className={styles.usersGridArea}>
              {users.length === 0 ? (
                <div className={styles.noUsers}>{t("usermanagement.notFound")}</div>
              ) : (
                users.map((user) => (
                  <div
                    className={styles.cardViewCard}
                    key={user.id}
                    onClick={() => navigate(`/admin/users/${user.id}`)}
                    tabIndex={0}
                    onKeyDown={e => { if (e.key === 'Enter') navigate(`/admin/users/${user.id}`); }}
                    style={{ cursor: "pointer" }}
                  >
                    <div className={styles.cardViewMainInfo}>
                      <span className={styles.cardViewUserName}>
                        {user.lastName} {user.firstName} {user.patronymic}
                      </span>
                    </div>
                    <div className={styles.cardViewDetails}>
                      <div className={styles.cardViewDetailRow}>
                        <span className={styles.cardViewLabel}>
                          {t("usermanagement.birthDate")}&nbsp;
                        </span>
                        <span className={styles.cardViewValue}>{formatDate(user.birthDate)}</span>
                      </div>
                      <div className={styles.cardViewDetailRow}>
                        <span className={styles.cardViewLabel}>
                          {t("usermanagement.email")}&nbsp;
                        </span>
                        <span className={styles.cardViewValue}>{user.email}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
        {pageCount > 1 && (
          <PageSelector
            pageCount={pageCount}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
};

export default UserManagement;
