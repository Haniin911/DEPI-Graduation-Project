import { Link } from 'react-router-dom';

const Logo = () => (
  <Link to="/" className="brand" aria-label="Donicci home">
    <span className="brand-text">
      Donicci<span className="brand-dot" aria-hidden="true" />
    </span>
  </Link>
);

export default Logo;