
import { useEffect, useState } from "react";
import "../assets/css/designers.css";
import "../assets/css/brandprofile.css";
import Breadcrumb from "../components/Breadcrumb";
import SearchField from "../components/SearchField";
import { TopThreeCard } from "../components/brandscomponents/TopThreeCard";
import { DataTable } from "../components/DataTable";
import { Pagination } from "@mui/material";
import { Award } from "lucide-react";
import { useApiQuery } from "../hooks/useApi";
import { useDebounce } from "../hooks/useDebounce";
import SkeletonLoader from "../components/SkeletonLoader";
import EmptyPage from "../components/EmptyPage";

import { useNavigate } from "react-router-dom";

interface BrandsResponseData {
  id: string;
  name: string;
  image: string;
  meta: { likes: number; follows: number; collections: number; designs: number; views: number; sold: number, rank?: number | string };
  rank?: number | string;
  points: number | null;

  badges?: ({ name: string } | string)[] | null;
  
}

interface BrandsResponse {
  total: number;
  results: BrandsResponseData[];
}

const getPointsValue = (points: BrandsResponseData["points"]): number =>
  typeof points === "number" ? points : points ?? 0;

const getRankValue = (brand: BrandsResponseData): number | undefined => {
  const rank = Number(brand.rank ?? brand.meta.rank);
  return Number.isInteger(rank) && rank > 0 ? rank : undefined;
};

const Brands: React.FC = () => {

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const offset = (currentPage - 1) * itemsPerPage;
  //get brands
  const { isLoading, data: newdata } = useApiQuery<BrandsResponse>(['brands', String(offset)], `/brands?limit=${itemsPerPage}&offset=${offset}`);
  
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const rankedData =
    (newdata?.results ?? [])
      .map((item, index) => ({
        ...item,
        displayRank: getRankValue(item) ?? offset + index + 1,
      }))
      .filter(
        (item) =>
          item.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
      )
      .sort(
        (a, b) =>
          a.displayRank - b.displayRank
      );
      
  const topThreeBrands = [1, 2, 3].flatMap((rank) => {
    const brand = rankedData.find((item) => item.displayRank === rank);
    return brand ? [brand] : [];
  });
  const otherDesigners = rankedData.filter(
    (brand) => brand.displayRank >= 4
  );

  const totalPages = Math.ceil(
    (newdata?.total ?? 0) / itemsPerPage
  );

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const navigate = useNavigate();

  return (
    <>
      <div className="container">
        <Breadcrumb crumbs={[{ label: "Home", href: "/" }, { label: "Brands", href: "/brands" }]} />
      </div>
      <div className="container-fluid brands-top">
        <div className="container">
          <div className="row d-flex justify-content-end">
            <div className="col-md-4 d-flex justify-content-end mb-4">
              <SearchField value={searchTerm} onChange={handleSearch} />
            </div>
            <div className="top-desc">
              <h3 className="">Top Designers</h3>
              <p>Designers are ranked based on their hardwork, dedication and resilience on Kafup. They gather points on many different criteria to boost their rank. Ranking is done weekly on accumulated points garnered by the designers. <a href="">See more</a> for our ranking criteria</p>
            </div>
          </div>

          {/* 1st 3 designers */}
          <div className="mt-5">
            {isLoading ? (
              <SkeletonLoader count={3} />
            ) : topThreeBrands.length === 0 ? (
              <EmptyPage title="No Top Designers Yet" message="Check back later to see who tops the charts!" />
            ) : (
              <div className="row d-flex justify-content-center flex-md-row flex-column gap-md-0 gap-4">
              {topThreeBrands.map((item) => {
                // Keep ranks 1–3 in podium order on mobile, with rank 1 centered on desktop.
                const orderClass =
                  item.displayRank === 1
                    ? "order-1 order-md-2"
                    : item.displayRank === 2
                      ? "order-2 order-md-1"
                      : "order-3 order-md-3";

                return (
                  <div className={`col-md-4 ${orderClass}`} key={item.id}>
                    <TopThreeCard 
                      name={item.name} 
                      meta={item.meta} 
                      badges={Array.isArray(item.badges) ? item.badges.map((badge) => typeof badge === "string" ? badge : badge.name) : []} 
                      pts={getPointsValue(item.points)} 
                      rank={item.displayRank}
                      image={item.image || `${import.meta.env.BASE_URL}assets/images/software dev.png`} 
                    />
                  </div>
                );
              })}
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Remaining designers */}
      <div className="container">
        <div className="mt-5">
          {otherDesigners.length === 0 && !isLoading ? (
            <EmptyPage title="No Other Designers Yet" message="The top-ranked designers are featured above." />
          ) : (
            <DataTable headings={["Rank", "Designer", "Sold", "Designs", "Badge", "Collections", "Points", "Actions"]} data={otherDesigners} renderRow={(item) => {
              const rank = item.displayRank;
              return (
                <tr>
                  <td>{rank}</td>
                  <td>
                    <div className="d-flex justify-content-start gap-2 brandslist">
                      <div className="d-flex align-items-center">
                        {rank === 1 ? (<Award fill="gold" stroke="white" size={30} />) : (rank === 2 ? (<Award fill="silver" stroke="white" size={30} />) : (rank === 3 ? (<Award fill="#CD7F32" stroke="white" size={30} />) : ("")))}
                      </div>
                      <img src={`${item.image ?? import.meta.env.BASE_URL + 'assets/images/software dev.png'}`} className="" />
                      <p className="d-flex align-items-center"> {item.name}</p>
                    </div>
                  </td>
                  <td>{item.meta.likes}</td>
                  <td>{item.meta.designs}</td>
                  <td>
                    <div className="badge-container">
                      {(Array.isArray(item.badges) ? item.badges : []).map((badge, idx) => (<span key={idx} className="brands-badge">{typeof badge === "string" ? badge : badge.name}</span>))}
                    </div>
                  </td>
                  <td>
                    {item.meta.collections}
                  </td>
                  <td>{getPointsValue(item.points)}</td>
                  <td>
                    <button className="btn btn-primary-sm" onClick={() => {navigate(`/profile/${item.name}/`)}}>View Profile</button>
                  </td>
                </tr>
              );
            }} />
          )}
        </div>

        <div className="row">
          <div className="d-flex justify-content-center">
            <Pagination count={totalPages} page={currentPage} onChange={(_, page) => setCurrentPage(page)} />
          </div>
        </div>
      

      </div>
    </>
  );
};

export default Brands;