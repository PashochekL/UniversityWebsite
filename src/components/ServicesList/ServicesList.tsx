import React, { useEffect, useState } from "react";
import ServiceCard from "../../pages/UsefulServices/ServiceCard";
import api from "../../token/refresh";
import PageSelector from "../../components/PageSelector/PageSelector";
import { useTranslation } from "react-i18next";
import qs from "qs";
import { useSearchParams } from "react-router-dom";

const MAX_PAGE_SIZE = 3;

interface Service {
  id: string;
  category: string;
  title: string;
  description: string;
  link: string;
  termsOfDisctribution: string;
  logo: {
    id: string;
    name: string;
    extension: string;
    size: number;
  } | null;
}

interface ServicesListProps {
  collapsed: boolean;
}

function getCategoriesForUser(userCategories?: string[]): string[] {
  if (!userCategories || userCategories.length === 0) {
    return ["ForAll", "Students", "Employees"];
  }
  const result: string[] = [];
  if (userCategories.includes("Students")) result.push("Students");
  if (userCategories.includes("Employees")) result.push("Employees");
  if (result.length === 0) return ["ForAll", "Students", "Employees"];
  return result;
}

const ServicesList: React.FC<ServicesListProps> = ({ collapsed }) => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(1);

  const { t } = useTranslation();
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

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);

        let userCategories: string[] = [];
        try {
          const val = localStorage.getItem("userCategories");
          if (val) {
            userCategories = val.startsWith("[") ? JSON.parse(val) : [val];
          }
        } catch {
          userCategories = [];
        }
        const categories = getCategoriesForUser(userCategories);

        const response = await api.get("/api/UsefulServices", {
          params: {
            categories,
            page: currentPage,
            pageSize: pageSize,
          },
          paramsSerializer: params => qs.stringify(params, { arrayFormat: "repeat" }),
        });

        const fetchedServices = response.data.results || [];
        const meta = response.data.metaData || {};
        const pageCount = meta.pageCount || 1;

        setTotalPages(pageCount);

        if (fetchedServices.length === 0 && currentPage > 1) {
          setCurrentPage(1);
        } else {
          setServices(fetchedServices);
        }

        setError(null);
      } catch (err: any) {
        setError(err.message || "Ошибка при загрузке сервисов");
        setServices([]);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [currentPage, pageSize]);

  if (loading) return <div>{t("usefulservice.loading")}</div>;
  if (error) return <div>{t("usefulservice.error")} {error}</div>;

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        boxSizing: "border-box",
        paddingBottom: "20px",
      }}
    >
      {services.length > 0 ? (
        services.map((service) => (
          <ServiceCard
            key={service.id}
            title={service.title}
            imageSrc={
              service.logo?.id
                ? `https://lk-stud.api.kreosoft.space/api/Files/${service.logo.id}`
                : "/placeholder.png"
            }
            descriptionTop={service.description}
            descriptionBottomHeader={
              service.termsOfDisctribution ||
              t("usefulservice.termsOfDistribution")
            }
            descriptionBottom={service.description}
            linkUrl={service.link}
            collapsed={collapsed}
          />
        ))
      ) : (
        <div>{t("usefulservice.notFound")}</div>
      )}

      <div
        style={{
          height: "40px",
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          marginTop: "20px",
        }}
      >
        <PageSelector
          pageCount={totalPages}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default ServicesList;
