
import { useNavigate } from "react-router-dom";
import "../styles/quickActions.css";
import type { QuickAction } from "../type";

type QuickActionsProps = {
  actions: QuickAction[];
}

const QuickActions = ({ actions }: QuickActionsProps) => {
  const navigate = useNavigate();

  return (
    <section className="quick-actions">
      
      <div className="quick-actions-header">
        <h2>Quick Actions</h2>

        <p>Quickly access important store functions</p>
      </div>
      

      <div className="quick-actions-grid">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.path}
              type="button"
              onClick={() => navigate(action.path)}
              className="quick-action-card"
            >
              <span className="quick-action-icon" aria-hidden="true">
                <Icon size={28} />
              </span>

              <h3>{action.title}</h3>
              <p>{action.description}</p>
            </button>
          );
        })}
      </div>

    </section>
  );
};

export default QuickActions;
