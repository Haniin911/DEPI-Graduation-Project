// HomePage.js
import React, { useState, useEffect } from 'react';
import './Css/HomePage.css';
import { Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import SocksCard from '../components/SocksCard';
import axios from 'axios';
import { API_URL, getImageUrl } from '../config';

// أرقام الأقسام (غيّريها هنا بس لو اتغيرت في الباك)
const MEN_CATEGORY = 1;
const WOMEN_CATEGORY = 3;

const socks = [
  { id: 1, title: 'شرابات انكل حريمي', imgSrc: '/images/Ankel.jpeg', to: '/category/3' },
  { id: 2, title: 'شرابات طويلة رجالي', imgSrc: '/images/Men.jpeg', to: '/category/1' },
  { id: 3, title: 'شرابات اطفالي', imgSrc: '/images/children.jpeg', to: '/category/10' },
  { id: 4, title: 'شرابات طويلة حريمي', imgSrc: '/images/tallwomen.jpeg', to: '/category/4' },
  { id: 5, title: 'العروض', imgSrc: '/images/offers.jpeg', to: '/Offers' },
];

// بيدعم لو الرد array مباشرة أو جوه products/data
const extractList = (data) =>
  Array.isArray(data) ? data : data?.products || data?.data || [];

const HomePage = () => {
  const [menProducts, setMenProducts] = useState([]);
  const [womenProducts, setWomenProducts] = useState([]);
  const [menError, setMenError] = useState(null);
  const [womenError, setWomenError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      setLoading(true);

      // allSettled: لو قسم فشل، التاني يفضل يظهر
      const [men, women] = await Promise.allSettled([
        axios.get(`${API_URL}/products/category/${MEN_CATEGORY}`, { signal: controller.signal }),
        axios.get(`${API_URL}/products/category/${WOMEN_CATEGORY}`, { signal: controller.signal }),
      ]);

      if (controller.signal.aborted) return;

      if (men.status === 'fulfilled') {
        setMenProducts(extractList(men.value.data));
        setMenError(null);
      } else {
        console.error('Error fetching men products:', men.reason);
        setMenError('حدث خطأ أثناء تحميل منتجات الرجالي.');
      }

      if (women.status === 'fulfilled') {
        setWomenProducts(extractList(women.value.data));
        setWomenError(null);
      } else {
        console.error('Error fetching women products:', women.reason);
        setWomenError('حدث خطأ أثناء تحميل منتجات الحريمي.');
      }

      setLoading(false);
    };

    fetchProducts();
    return () => controller.abort();
  }, []);

  const renderProducts = (list) =>
    list.map((sock) => (
      <SocksCard
        key={sock._id}
        id={sock._id}
        image={getImageUrl(sock.image)}
        name={sock.name}
        deletedPrice={sock.deletedPrice}
        currentPrice={sock.price}
      />
    ));

  return (
    <section className="home-page">
      <div className="container-fluid">
        <Row>
          <Col lg={6} md={12} className="image-container">
            <img src="/images/SosksRight.jpeg" alt="عرض الشرابات اليمنى" className="img-fluid animated-image-left" />
          </Col>
          <Col lg={6} md={12} className="image-container">
            <img src="/images/SocksLeft.jpeg" alt="عرض الشرابات اليسرى" className="img-fluid animated-image-right" />
          </Col>
          <div className="centered-box">
            <p>جواربنا المميزة مصنوعة من مواد عالية الجودة توفر أقصى درجات الراحة والمتانة.</p>
            <div className="Links">
              <Link className="btn-custom" to="/category/3">شراب حريمي</Link>
              <Link className="btn-custom" to="/category/1">شراب رجالي</Link>
            </div>
          </div>
        </Row>
      </div>

      <Container className="mt-5">
        <Row>
          {socks.map((item) => (
            <Col md={3} key={item.id} className="mb-4 text-center">
              <div className="circle-image">
                <img src={item.imgSrc} alt={item.title} />
              </div>
              <h5>{item.title}</h5>
              <Link to={item.to} className="More">
                المزيد↖
              </Link>
            </Col>
          ))}
        </Row>
      </Container>

      <Container fluid className="mt-3">
        <h1 className="head">
          <span className="highlight">رجالي !!</span>
          <Link className="more-btn" to="/category/2">
            عرض المزيد
          </Link>
        </h1>
        {loading && <p className="text-center">جاري التحميل...</p>}
        {menError && <p className="error-message">{menError}</p>}
        <Row id="men-product-list">{renderProducts(menProducts)}</Row>
      </Container>

      <Container fluid className="mt-3">
        <h1 className="head">
          <span className="highlight">حريمي!!</span>
          <Link className="more-btn" to="/category/3">
            عرض المزيد
          </Link>
        </h1>
        {womenError && <p className="error-message">{womenError}</p>}
        <Row id="women-product-list">{renderProducts(womenProducts)}</Row>
      </Container>
    </section>
  );
};

export default HomePage;