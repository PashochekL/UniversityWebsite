import React, { useEffect, useState } from "react";
import ServiceCard from "../../pages/UsefulServices/ServiceCard";
import api from "../../token/refresh";
import PageSelector from "../../components/PageSelector/PageSelector";
import { useTranslation } from "react-i18next";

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

const ServicesList: React.FC<ServicesListProps> = ({ collapsed }) => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const userCategory = localStorage.getItem("userCategory");

        const response = await api.get("/api/UsefulServices", {
          params: {
            categories: userCategory ? [userCategory] : undefined,
            page,
            pageSize: 3,
          },
        });

        setServices(response.data.results);
        setPageCount(response.data.metaData.pageCount);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Ошибка при загрузке сервисов");
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [page]);

  if (loading) return <div>{t("usefulservice.loading")}</div>;
  if (error) return <div>{t("usefulservice.error")} {error}</div>;

  return (
    <>
        <div
        style={{
            flexGrow: 1,
            overflowY: "auto",
            paddingBottom: "20px",
            width: collapsed ? "1232px" : "1069px",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
        }}
        >
        {services.map((service) => (
            <ServiceCard
            key={service.id}
            title={service.title}
            imageSrc={
                service.logo?.id
                ? `https://lk-stud.api.kreosoft.space/api/Files/${service.logo.id}`
                : "/placeholder.png"
            }
            descriptionTop={service.description}
            descriptionBottomHeader={service.termsOfDisctribution || t("usefulservice.termsOfDistribution")}
            descriptionBottom={service.description}
            linkUrl={service.link}
            collapsed={collapsed}
            />
        ))}
        </div>

        <div
        style={{
            height: "40px",
            width: "1232px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            marginTop: "20px",
            marginLeft: collapsed ? 0 : -100,
        }}
        >
        <PageSelector pageCount={pageCount} currentPage={page} onPageChange={setPage} />
        </div>
    </>
  );
};

export default ServicesList;
