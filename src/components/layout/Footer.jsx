// ═══════════════════════════════════════
// FOOTER — Site footer
// ═══════════════════════════════════════
import { Link } from 'react-router-dom';

const Footer = () => {
  const columns = [
    {
      title: 'Shop',
      links: [
        { label: 'All Products', to: '/products' },
        { label: 'Apple', to: '/products?brand=apple' },
        { label: 'Samsung', to: '/products?brand=samsung' },
        { label: 'OPPO', to: '/products?brand=oppo' },
        { label: 'Xiaomi', to: '/products?brand=xiaomi' },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'Sign In', to: '/login' },
        { label: 'Register', to: '/register' },
        { label: 'My Orders', to: '/orders' },
        { label: 'Profile', to: '/profile' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Contact Us', to: '#' },
        { label: 'FAQs', to: '#' },
        { label: 'Shipping Info', to: '#' },
        { label: 'Returns', to: '#' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About', to: '#' },
        { label: 'Careers', to: '#' },
        { label: 'Privacy Policy', to: '#' },
        { label: 'Terms of Service', to: '#' },
      ],
    },
  ];

  return (
    <footer className="bg-primary text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Main footer */}
        <div className="py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                {col.title}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-sm text-gray-300 hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="py-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center">
              <span className="text-primary font-black text-xs">TV</span>
            </div>
            <span className="text-sm text-gray-400">
              © {new Date().getFullYear()} <span className="font-semibold text-gray-300">TechVerse</span> by Hamza. All rights reserved.
            </span>
          </div>

          {/* Social icons */}
          <div className="flex items-center gap-4">
            {['Twitter', 'GitHub', 'Instagram'].map((social) => (
              <a key={social} href="#" className="text-gray-400 hover:text-white transition-colors">
                <span className="text-xs">{social}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
