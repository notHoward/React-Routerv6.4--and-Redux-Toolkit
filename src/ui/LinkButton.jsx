import { Link, useNavigate } from "react-router-dom";

function LinkButton({ children, to }) {
  const className =
    ":hover text-sm text-blue-500 hover:text-blue-900 hover:underline";

  const navigate = useNavigate();

  if (to === "-1") {
    return (
      <Link className={className} onClick={() => navigate(-1)}>
        &larr; Go back
      </Link>
    );
  }
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}

export default LinkButton;
