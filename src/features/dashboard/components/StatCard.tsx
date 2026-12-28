
import type { StatCardData } from "../type";
import "../styles/dashboard.css";

type StatCardProps = StatCardData;

const StatCard = ({
  title,
  value,
  description,
  icon,
  iconBackground,
  iconColor,
}: StatCardProps) => {
  const Icon = icon;

  return (
    <div className="stat-card">

      <div className="stat-card-content">

        <div>
          <p className="stat-title">{title}</p>

          <h3>{value}</h3>
        </div>

        <div
          className={`stat-icon icon-${iconBackground} icon-${iconColor}`}
          aria-hidden="true"
        >
          <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
        </div>

      </div>

      <p className="stat-description">
        {description}
      </p>

    </div>
  );
};

export default StatCard;
