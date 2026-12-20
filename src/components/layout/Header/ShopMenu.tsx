import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { NavDropdown } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from 'app/hooks';
import { fetchCategories } from 'features/categories/categoriesSlice';

const ShopMenu = () => {
  const dispatch = useAppDispatch();
  const { items, status } = useAppSelector((state) => state.categories);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchCategories());
  }, [status, dispatch]);

  return (
    <NavDropdown title="Shop" id="shop-dropdown" className="nav-item-shop">
      <NavDropdown.Item as={Link} to="/category/all">
        All products
      </NavDropdown.Item>
      <NavDropdown.Divider />

      {status === 'loading' && <span className="dropdown-note">Loading…</span>}
      {status === 'failed' && <span className="dropdown-note">Couldn’t load categories</span>}

      {items.map((cat) => (
        <NavDropdown.Item key={cat._id} as={Link} to={`/category/${cat.categoryId}`}>
          {cat.name}
        </NavDropdown.Item>
      ))}
    </NavDropdown>
  );
};

export default ShopMenu;