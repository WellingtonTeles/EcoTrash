import { useLocation } from "react-router-dom";

export default function RouteTransition() {
  const location = useLocation();

  return (
    <div
      key={location.pathname}
      className="route-progress active"
      aria-hidden="true"
      data-testid="route-progress"
    />
  );
}
