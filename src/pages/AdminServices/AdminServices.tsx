import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import MySidebar from "../../components/Sidebar/sidebar";
import LanguageSelector from "../../components/Language/Language";
import Button from "../../components/Button/Button";
import MenuMini from "../../assets/MenuMini.svg";
import PlusIcon from "../../assets/PlusIcon.svg";
import PlusIconReverse from "../../assets/PlusIconReverse.svg";
import Vector from "../../assets/Vector.svg";
import VectorReverse from "../../assets/VectorReverse.svg";
import ChangePensil from "../../assets/ChangePensil.svg";
import DeleteImage from "../../assets/DeleteImage.svg";
import PageSelector from "../../components/PageSelector/PageSelector";
import styles from "./AdminServices.module.css";
import { useTranslation } from "react-i18next";
import api from "../../token/refresh";
import qs from "qs";
import AddServiceModal from "./AddServiceModal";
import { useNotification } from "../../components/Notification/NotificationProvider";

interface ServiceLogo {
  id: string;
  name: string;
  extension: string;
  size: number;
}

interface Service {
  id: string;
  category: string;
  title: string;
  description: string;
  link: string;
  termsOfDisctribution: string;
  logo: ServiceLogo | null;
}

interface MetaData {
  pageCount: number;
  totalItemCount: number;
  pageNumber: number;
  pageSize: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  isFirstPage: boolean;
  isLastPage: boolean;
  firstItemOnPage: number;
  lastItemOnPage: number;
}

const CATEGORY_LABELS: Record<string, string> = {
  ForAll: "Общее",
  Students: "Студент",
  Employees: "Сотрудник",
};

const MAX_PAGE_SIZE = 4;

const AdminServices: React.FC = () => {
  const [collapsed, setCollapsed] = useState(true);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [metaData, setMetaData] = useState<MetaData | null>(null);
  const [expandedCards, setExpandedCards] = useState<{ [id: string]: boolean }>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [editService, setEditService] = useState<Service | null>(null);

  const notify = useNotification();
  const { t } = useTranslation();
  const navigate = useNavigate();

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

  const [page, setPage] = useState(getInitialPage());
  const [pageSize, setPageSize] = useState(getInitialPageSize());

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    params.set("pageSize", pageSize.toString());
    setSearchParams(params, { replace: true });
  }, [page, pageSize]);

  useEffect(() => {
    if (pageSize > MAX_PAGE_SIZE) setPageSize(MAX_PAGE_SIZE);
  }, [pageSize]);

  const fetchServices = () => {
    api
      .get("/api/UsefulServices", {
        params: {
          categories: ["ForAll", "Students", "Employees"],
          page: page,
          pageSize: pageSize,
        },
        paramsSerializer: params => qs.stringify(params, { arrayFormat: "repeat" }),
      })
      .then((res: any) => {
        setServices(res.data.results || []);
        setMetaData(res.data.metaData || null);

        if ((res.data.results?.length === 0) && page > 1) {
          setPage(1);
        }
      })
      .catch(() => {
        setServices([]);
        setMetaData(null);
      });
  };

  useEffect(() => {
    fetchServices();
  }, [page, pageSize]);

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

  const getLogoUrl = (logo: ServiceLogo | null) => {
    return logo ? `${api.defaults.baseURL}/api/Files/${logo.id}` : "";
  };

  const getCategoryLabel = (category: string) => {
    return t(`adminservice.categoryLabels.${category}`) || CATEGORY_LABELS[category] || category;
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const toggleCard = (id: string) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleDeleteService = async (id: string) => {
    try {
      await api.delete(`/api/UsefulServices/${id}`);
      notify({
        type: "success",
        title: t("profile.titleSuccess"),
        message: t("adminservice.deleteSuccess") || "Сервис успешно удалён",
      });
      const totalCards = (metaData?.totalItemCount || 1) - 1;
      const newPageCount = Math.ceil(totalCards / pageSize);
      if (page > newPageCount && newPageCount > 0) {
        setPage(newPageCount);
      } else {
        fetchServices();
      }
    } catch (error) {
      notify({
        type: "error",
        title: t("profile.titleError"),
        message: t("adminservice.deleteError") || "Ошибка при удалении!",
      });
    }
  };

  const openAddModal = () => {
    setEditService(null);
    setShowAddModal(true);
  };

  const openEditModal = (service: Service) => {
    setEditService(service);
    setShowAddModal(true);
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
              <div className={styles.headerTitle}>
                {t("adminservice.breadcrumbAdmin")}
              </div>
              <div className={styles.headerRight}>
                <LanguageSelector iconsOnly={true} />
              </div>
            </>
          )}
        </div>

        {windowWidth < 1200 ? (
          <div className={styles.breadcrumbArea}>
            <div className={styles.adminTitle}>
              {t("adminservice.breadcrumbAdmin")}
            </div>
            <div className={styles.breadcrumb}>
              <span
                className={styles.breadcrumbLink}
                onClick={() => navigate("/events")}
                style={{ cursor: "pointer" }}
              >
                {t("adminservice.breadcrumbHome")}
              </span>
              <span className={styles.breadcrumbDivider}>/</span>
              <span
                className={styles.breadcrumbLink}
                onClick={() => navigate("/admin")}
                style={{ cursor: "pointer" }}
              >
                {t("adminservice.breadcrumbAdmin")}
              </span>
              <span className={styles.breadcrumbDivider}>/</span>
              <span className={styles.breadcrumbActive}>
                {windowWidth < 750
                  ? t("adminservice.externalservices")
                  : t("adminservice.breadcrumbCurrent")}
              </span>
            </div>
          </div>
        ) : (
          <div className={styles.breadcrumb}>
            <span
              className={styles.breadcrumbLink}
              onClick={() => navigate("/events")}
              style={{ cursor: "pointer" }}
            >
              {t("adminservice.breadcrumbHome")}
            </span>
            <span className={styles.breadcrumbDivider}>/</span>
            <span
              className={styles.breadcrumbLink}
              onClick={() => navigate("/admin")}
              style={{ cursor: "pointer" }}
            >
              {t("adminservice.breadcrumbAdmin")}
            </span>
            <span className={styles.breadcrumbDivider}>/</span>
            <span className={styles.breadcrumbActive}>
              {t("adminservice.breadcrumbCurrent")}
            </span>
          </div>
        )}

        <div className={styles.mainArea}>
          <div className={styles.servicesHeader}>
            <span className={styles.servicesTitle}>
              {windowWidth < 750 ? t("adminservice.externalservices") : t("adminservice.breadcrumbCurrent")}
            </span>
            <Button className={styles.addButton} onClick={openAddModal}>
              {t("adminservice.addService")}
              <img
                src={windowWidth < 750 ? PlusIconReverse : PlusIcon}
                alt="+"
                style={{ marginLeft: 8, width: 18, height: 18 }}
              />
            </Button>
          </div>

          <div className={styles.servicesListArea}>
            {services.map((service, idx) => (
              <React.Fragment key={service.id}>
                <div className={styles.serviceCard}>
                  <div className={styles.serviceCardInner}>
                    {windowWidth < 750 ? (
                      <>
                        <div className={styles.topRow}>
                          <div className={styles.logoArea}>
                            {service.logo?.id ? (
                              <img
                                src={getLogoUrl(service.logo)}
                                alt={service.title}
                                width={64}
                                height={48}
                                style={{ objectFit: "contain" }}
                              />
                            ) : (
                              <div className={styles.logoPlaceholder}></div>
                            )}
                          </div>
                          <div className={styles.actionsArea}>
                            <img
                              src={ChangePensil}
                              alt="Edit"
                              width={24}
                              height={24}
                              className={styles.actionIcon}
                              onClick={() => openEditModal(service)}
                              style={{ cursor: "pointer" }}
                            />
                            <img
                              src={DeleteImage}
                              alt="Delete"
                              width={24}
                              height={24}
                              className={styles.actionIcon}
                              onClick={() => handleDeleteService(service.id)}
                              style={{ cursor: "pointer" }}
                            />
                          </div>
                        </div>
                        <div className={styles.serviceTitle}>{service.title}</div>
                        <div className={styles.detailsRow}>
                          <div className={styles.serviceDetailsBlock}>
                            <div className={styles.serviceLabel}>{t("adminservice.link")}</div>
                            <div className={styles.serviceValue}>{service.link}</div>
                          </div>
                          <div className={styles.serviceDetailsBlock}>
                            <div className={styles.serviceLabel}>{t("adminservice.type")}</div>
                            <div className={styles.serviceValue}>
                              {getCategoryLabel(service.category)}
                            </div>
                          </div>
                        </div>
                        {expandedCards[service.id] && (
                          <div className={styles.expandedContent}>
                            <div className={styles.expandedLine} />
                            <div className={styles.expandedBlock}>
                              <div className={styles.expandedLabel}>{t("adminservice.description")}</div>
                              <div className={styles.expandedValue}>{service.description}</div>
                            </div>
                            <div className={styles.expandedLine} />
                            <div className={styles.expandedBlock}>
                              <div className={styles.expandedLabel}>{t("adminservice.termsOfDistribution")}</div>
                              <div className={styles.expandedValue}>{service.termsOfDisctribution}</div>
                            </div>
                          </div>
                        )}
                        <div className={styles.serviceVectorRow}>
                          <img
                            src={expandedCards[service.id] ? VectorReverse : Vector}
                            alt="Vector"
                            className={styles.serviceVectorIcon}
                            width={16}
                            height={8}
                            style={{ cursor: "pointer" }}
                            onClick={() => toggleCard(service.id)}
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className={styles.logoArea}>
                          {service.logo?.id ? (
                            <img
                              src={getLogoUrl(service.logo)}
                              alt={service.title}
                              width={180}
                              height={75}
                              style={{ objectFit: "contain" }}
                            />
                          ) : (
                            <div className={styles.logoPlaceholder}></div>
                          )}
                        </div>
                        <div className={styles.serviceInfoArea}>
                          <div className={styles.serviceTitle}>{service.title}</div>
                          <div className={styles.serviceDetailsRow}>
                            <div className={styles.serviceDetailsBlock}>
                              <div className={styles.serviceLabel}>{t("adminservice.link")}</div>
                              <div className={styles.serviceValue}>{service.link}</div>
                            </div>
                            <div className={styles.serviceDetailsBlock}>
                              <div className={styles.serviceLabel}>{t("adminservice.type")}</div>
                              <div className={styles.serviceValue}>
                                {getCategoryLabel(service.category)}
                              </div>
                            </div>
                          </div>
                          {expandedCards[service.id] && (
                            <div className={styles.expandedContent}>
                              <div className={styles.expandedLine} />
                              <div className={styles.expandedBlock}>
                                <div className={styles.expandedLabel}>{t("adminservice.description")}</div>
                                <div className={styles.expandedValue}>{service.description}</div>
                              </div>
                              <div className={styles.expandedLine} />
                              <div className={styles.expandedBlock}>
                                <div className={styles.expandedLabel}>{t("adminservice.termsOfDistribution")}</div>
                                <div className={styles.expandedValue}>{service.termsOfDisctribution}</div>
                              </div>
                            </div>
                          )}
                          <div className={styles.serviceVectorRow}>
                            <img
                              src={expandedCards[service.id] ? VectorReverse : Vector}
                              alt="Vector"
                              className={styles.serviceVectorIcon}
                              width={16}
                              height={8}
                              style={{ cursor: "pointer" }}
                              onClick={() => toggleCard(service.id)}
                            />
                          </div>
                        </div>
                        <div className={styles.serviceActionsContainer}>
                          <div className={styles.actionsArea}>
                            <img
                              src={ChangePensil}
                              alt="Edit"
                              width={24}
                              height={24}
                              className={styles.actionIcon}
                              onClick={() => openEditModal(service)}
                              style={{ cursor: "pointer" }}
                            />
                            <img
                              src={DeleteImage}
                              alt="Delete"
                              width={24}
                              height={24}
                              className={styles.actionIcon}
                              onClick={() => handleDeleteService(service.id)}
                              style={{ cursor: "pointer" }}
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                {idx !== services.length - 1 && idx < 3 && (
                  <div className={styles.serviceDivider}></div>
                )}
              </React.Fragment>
            ))}
          </div>
          {metaData && metaData.pageCount > 1 && (
            <div style={{ margin: "24px auto 0", display: "flex", justifyContent: "center" }}>
              <PageSelector
                currentPage={metaData.pageNumber}
                pageCount={metaData.pageCount}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
      <AddServiceModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={fetchServices}
        service={editService}
      />
    </div>
  );
};

export default AdminServices;
