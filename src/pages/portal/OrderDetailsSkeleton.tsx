import { Skeleton } from "@mui/material";

const OrderDetailsSkeleton: React.FC = () => (
  <main
    className="container portal-order-page py-4 py-lg-5"
    aria-label="Loading order"
    aria-busy="true"
  >
    <div className="d-flex align-items-center justify-content-between mb-4">
      <div>
        <Skeleton animation="wave" width={180} height={32} />
        <Skeleton animation="wave" width={120} height={24} />
      </div>
      <Skeleton animation="wave" variant="rounded" width={100} height={38} />
    </div>

    <section className="portal-detail-panel mb-4">
      <header className="portal-detail-header d-flex align-items-center justify-content-between p-3 p-md-4">
        <Skeleton animation="wave" width="35%" height={28} />
        <Skeleton animation="wave" variant="rounded" width={110} height={32} />
      </header>
      <div className="row g-3 p-3 p-md-4">
        {[0, 1, 2].map((index) => (
          <div
            className={index === 0 ? "col-12 col-lg-6" : "col-6 col-lg-3"}
            key={index}
          >
            <Skeleton
              animation="wave"
              variant="rounded"
              width="100%"
              height={150}
            />
          </div>
        ))}
      </div>
    </section>

    <div className="row g-4 mb-4">
      {[0, 1].map((index) => (
        <div className="col-12 col-lg-6" key={index}>
          <section className="portal-detail-panel h-100 p-3 p-md-4">
            <Skeleton animation="wave" width="40%" height={28} />
            <Skeleton animation="wave" width="75%" height={20} />
            <Skeleton
              animation="wave"
              variant="rounded"
              width="100%"
              height={180}
            />
          </section>
        </div>
      ))}
    </div>

    <section className="portal-detail-panel mb-4 p-3 p-md-4">
      <Skeleton animation="wave" width="25%" height={28} />
      <div className="row g-3 mt-1">
        {[0, 1].map((index) => (
          <div className="col-12 col-md-6" key={index}>
            <Skeleton
              animation="wave"
              variant="rounded"
              width="100%"
              height={110}
            />
          </div>
        ))}
      </div>
    </section>

    <section className="portal-detail-panel p-3 p-md-4">
      <Skeleton animation="wave" width="30%" height={28} />
      <Skeleton animation="wave" width="100%" height={24} />
      <Skeleton animation="wave" width="100%" height={24} />
      <Skeleton
        animation="wave"
        variant="rounded"
        width="100%"
        height={40}
      />
    </section>
  </main>
);

export default OrderDetailsSkeleton;
