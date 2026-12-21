import { Container } from 'react-bootstrap';
import shelfImg from 'assets/images/shelf-textiles.webp';
import './Contact.css';

// عدّلي البيانات دي ببياناتك الحقيقية
const CONTACTS = [
  { label: 'Email', value: 'hello@donicci.com', href: 'mailto:hello@donicci.com', tone: 'pink' },
  { label: 'Phone', value: '+20 100 000 0000', href: 'tel:+201000000000', tone: 'blue' },
  { label: 'WhatsApp', value: 'Chat with us', href: 'https://wa.me/201000000000', tone: 'mint' },
  { label: 'Hours', value: 'Sat – Thu, 10am – 8pm', href: undefined, tone: 'yellow' },
] as const;

const Contact = () => (
  <section className="contact-page">
    <Container className="soft-in">
      <header className="contact-head">
        <p className="contact-eyebrow">Get in touch</p>
        <h1>Contact us</h1>
        <p className="contact-sub">Questions about an order or a product? We’re happy to help.</p>
      </header>
      <div className="contact-layout">
        <div className="contact-photo">
          <img src={shelfImg} alt="Folded textiles on a wooden shelf" loading="lazy" />
        </div>
        <div className="contact-grid">
          {CONTACTS.map(({ label, value, href, tone }) => {
            const content = (
              <>
                <span className="contact-label">{label}</span>
                <span className="contact-value">{value}</span>
              </>
            );
            return href ? (
              <a key={label} href={href} className={`contact-card tone-${tone}`}>{content}</a>
            ) : (
              <div key={label} className={`contact-card tone-${tone}`}>{content}</div>
            );
          })}
        </div>
      </div>
    </Container>
  </section>
);

export default Contact;