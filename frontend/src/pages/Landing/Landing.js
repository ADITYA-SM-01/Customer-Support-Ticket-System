import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import AOS from 'aos';
import 'aos/dist/aos.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Ticket, 
  MessageSquare, 
  BarChart3, 
  Shield, 
  Clock, 
  Users,
  CheckCircle2,
  ArrowRight,
  Zap,
  Globe
} from 'lucide-react';
import './Landing.css';

gsap.registerPlugin(ScrollTrigger);

const Landing = () => {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const titleRef = useRef(null);
  const descRef = useRef(null);
  const statsRef = useRef(null);
  const cardsRef = useRef([]);

  const handleNavigation = (path) => {
    try {
      navigate(path);
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      easing: 'ease-out-cubic'
    });

    // GSAP Hero Animations
    const ctx = gsap.context(() => {
      // Title animation with split text effect
      gsap.from(titleRef.current, {
        opacity: 0,
        y: 100,
        duration: 1.2,
        ease: 'power4.out',
        delay: 0.3
      });

      // Description fade in
      gsap.from(descRef.current, {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power3.out',
        delay: 0.6
      });

      // Stats stagger animation
      gsap.from(statsRef.current?.children || [], {
        opacity: 0,
        y: 30,
        scale: 0.8,
        duration: 0.8,
        stagger: 0.15,
        ease: 'back.out(1.7)',
        delay: 1
      });

      // Hero cards floating animation
      cardsRef.current.forEach((card, i) => {
        if (card) {
          // Set initial visible state
          gsap.set(card, {
            opacity: 1,
            x: 0,
            y: 0,
            rotation: 0
          });

          // Entrance animation
          gsap.from(card, {
            opacity: 0,
            x: i % 2 === 0 ? -100 : 100,
            rotation: i % 2 === 0 ? -15 : 15,
            duration: 1.2,
            ease: 'elastic.out(1, 0.5)',
            delay: 0.8 + i * 0.2
          });

          // Continuous floating (delayed to start after entrance)
          gsap.to(card, {
            y: -20,
            duration: 2 + i * 0.5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            delay: 2 + i * 0.2
          });
        }
      });

      // Parallax effect on scroll
      gsap.to(heroRef.current, {
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1
        },
        y: 200,
        opacity: 0.5
      });
    });

    return () => ctx.revert();
  }, []);

  const features = [
    {
      icon: <Ticket size={32} />,
      title: 'Centralized Ticket Management',
      description: 'Manage all customer support tickets in one unified platform with complete visibility.'
    },
    {
      icon: <MessageSquare size={32} />,
      title: 'Real-time Collaboration',
      description: 'Team members can collaborate seamlessly with comments and instant updates.'
    },
    {
      icon: <BarChart3 size={32} />,
      title: 'Analytics & Insights',
      description: 'Track performance metrics, response times, and resolution rates effortlessly.'
    },
    {
      icon: <Shield size={32} />,
      title: 'Role-Based Access Control',
      description: 'Secure access with customer, agent, and admin roles for proper authorization.'
    },
    {
      icon: <Clock size={32} />,
      title: 'Priority Management',
      description: 'Categorize and prioritize tickets from low to urgent for efficient handling.'
    },
    {
      icon: <Users size={32} />,
      title: 'Multi-User Support',
      description: 'Scale your support team with unlimited agents and customer accounts.'
    }
  ];

  const benefits = [
    'Reduce response times by up to 60%',
    'Improve customer satisfaction scores',
    'Complete audit trail for compliance',
    'Automated ticket routing and assignment',
    'Mobile-responsive design',
    '99.9% uptime guarantee'
  ];

  const stats = [
    { value: '10K+', label: 'Tickets Resolved' },
    { value: '<2min', label: 'Avg Response Time' },
    { value: '98%', label: 'Customer Satisfaction' },
    { value: '24/7', label: 'Support Available' }
  ];

  return (
    <div className="landing-page">
      {/* Navigation */}
      <motion.nav 
        className="landing-nav"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <div className="landing-nav-content">
          <motion.div 
            className="landing-logo"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <motion.img 
              src="/assets/logo.png" 
              alt="CSTS Logo" 
              className="logo-image"
              initial={{ rotate: -180, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
            />
            <span>CUSTOMER SUPPORT TICKET SYSTEM</span>
          </motion.div>
          <div className="landing-nav-actions">
            <motion.button 
              className="btn-secondary-landing"
              onClick={() => handleNavigation('/login')}
              whileHover={{ scale: 1.05, boxShadow: "0 5px 15px rgba(102, 126, 234, 0.3)" }}
              whileTap={{ scale: 0.95 }}
            >
              Login
            </motion.button>
            <motion.button 
              className="btn-primary-landing"
              onClick={() => handleNavigation('/register')}
              whileHover={{ scale: 1.05, boxShadow: "0 8px 20px rgba(102, 126, 234, 0.4)" }}
              whileTap={{ scale: 0.95 }}
            >
              Get Started
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="hero-section" ref={heroRef}>
        <video autoPlay loop muted playsInline className="landing-video-bg">
          <source src="/assets/background-video.mp4" type="video/mp4" />
        </video>
        <div className="hero-container">
          <div className="hero-content">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="hero-logo-wrapper"
          >
            <img src="/assets/logo.png" alt="CSTS" className="hero-logo-image" />
          </motion.div>
          
          <h1 
            className="hero-title"
            ref={titleRef}
          >
            Transform Your Customer Support
            <span className="hero-gradient"> Experience</span>
          </h1>
          <p 
            className="hero-description"
            ref={descRef}
          >
            Streamline support operations with our ticket management system. 
            Resolve issues faster, collaborate better, and delight your customers.
          </p>
          <motion.div 
            className="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
          >
            <motion.button 
              className="btn-hero-primary"
              onClick={() => handleNavigation('/register')}
              whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(102, 126, 234, 0.4)" }}
              whileTap={{ scale: 0.95 }}
            >
              Start Free Trial
              <ArrowRight size={20} />
            </motion.button>
            <motion.button 
              className="btn-hero-secondary"
              onClick={() => handleNavigation('/login')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Sign In
            </motion.button>
          </motion.div>
          <div 
            className="hero-stats"
            ref={statsRef}
          >
            {stats.map((stat, index) => (
              <div 
                key={index} 
                className="stat-item"
              >
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
          </div>
          <div className="hero-visual">
          <div 
            className="hero-card hero-card-1"
            ref={el => cardsRef.current[0] = el}
          >
            <div className="card-header">
              <Ticket size={24} className="card-icon" />
              <span className="badge badge-high">HIGH</span>
            </div>
            <h3>Login Authentication Issue</h3>
            <p>Users unable to access dashboard...</p>
            <div className="card-footer">
              <span className="status-badge status-in-progress">In Progress</span>
              <span className="card-time">2 min ago</span>
            </div>
          </div>
          <div 
            className="hero-card hero-card-2"
            ref={el => cardsRef.current[1] = el}
          >
            <div className="card-header">
              <MessageSquare size={24} className="card-icon" />
              <span className="badge badge-medium">MEDIUM</span>
            </div>
            <h3>Feature Request: Dark Mode</h3>
            <p>Multiple users requesting dark theme...</p>
            <div className="card-footer">
              <span className="status-badge status-open">Open</span>
              <span className="card-time">5 min ago</span>
            </div>
          </div>
          <div 
            className="hero-card hero-card-3"
            ref={el => cardsRef.current[2] = el}
          >
            <div className="card-header">
              <CheckCircle2 size={24} className="card-icon" />
              <span className="badge badge-urgent">URGENT</span>
            </div>
            <h3>Payment Gateway Error</h3>
            <p>Critical issue affecting transactions...</p>
            <div className="card-footer">
              <span className="status-badge status-resolved">Resolved</span>
              <span className="card-time">10 min ago</span>
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header" data-aos="fade-up">
          <span className="section-badge">Features</span>
          <h2 className="section-title">Everything You Need to Succeed</h2>
          <p className="section-description">
            Powerful features designed to enhance your support workflow
          </p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.div 
              key={index} 
              className="feature-card"
              data-aos="fade-up"
              data-aos-delay={index * 100}
              whileHover={{ 
                scale: 1.05,
                boxShadow: "0 15px 40px rgba(102, 126, 234, 0.2)"
              }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <motion.div 
                className="feature-icon"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                {feature.icon}
              </motion.div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits-section">
        <div className="benefits-content">
          <div className="benefits-text" data-aos="fade-right">
            <span className="section-badge">Why Choose CSTS</span>
            <h2 className="section-title">Built for Modern Support Teams</h2>
            <p className="section-description">
              Our platform combines cutting-edge technology with intuitive design 
              to deliver exceptional customer support experiences.
            </p>
            <ul className="benefits-list">
              {benefits.map((benefit, index) => (
                <motion.li 
                  key={index} 
                  className="benefit-item"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ x: 10 }}
                >
                  <CheckCircle2 size={20} className="benefit-icon" />
                  <span>{benefit}</span>
                </motion.li>
              ))}
            </ul>
            <motion.button 
              className="btn-benefits"
              onClick={() => handleNavigation('/register')}
              whileHover={{ scale: 1.05, boxShadow: "0 12px 35px rgba(102, 126, 234, 0.5)" }}
              whileTap={{ scale: 0.95 }}
            >
              Get Started Now
              <ArrowRight size={20} />
            </motion.button>
          </div>
          <div className="benefits-visual" data-aos="fade-left">
            {[
              { icon: <Globe size={24} />, title: "Global Reach", value: "150+", label: "Countries Served" },
              { icon: <Users size={24} />, title: "Team Power", value: "5K+", label: "Active Agents" },
              { icon: <Zap size={24} />, title: "Lightning Fast", value: "99.9%", label: "Uptime SLA" }
            ].map((item, index) => (
              <motion.div 
                key={index}
                className="benefits-card"
                whileHover={{ scale: 1.05, y: -10 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="benefits-card-header">
                  {item.icon}
                  <span>{item.title}</span>
                </div>
                <div className="benefits-metric">
                  <div className="metric-value">{item.value}</div>
                  <div className="metric-label">{item.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <motion.div 
          className="cta-content"
          data-aos="zoom-in"
        >
          <h2 className="cta-title">Ready to Transform Your Support?</h2>
          <p className="cta-description">
            Join thousands of companies delivering exceptional customer experiences
          </p>
          <div className="cta-actions">
            <motion.button 
              className="btn-cta-primary"
              onClick={() => handleNavigation('/register')}
              whileHover={{ scale: 1.05, boxShadow: "0 15px 40px rgba(255, 255, 255, 0.3)" }}
              whileTap={{ scale: 0.95 }}
            >
              Create Free Account
              <ArrowRight size={20} />
            </motion.button>
            <motion.button 
              className="btn-cta-secondary"
              onClick={() => handleNavigation('/login')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Sign In to Dashboard
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <motion.div 
              className="footer-logo"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <img src="/assets/logo.png" alt="CSTS Logo" className="footer-logo-image" />
              <span>CSTS</span>
            </motion.div>
            <p>Customer Support Ticket System</p>
          </div>
          <div className="footer-links">
            <div className="footer-column">
              <h4>Product</h4>
              <button onClick={() => handleNavigation('/product')}>Product</button>
              <button onClick={() => handleNavigation('/features')}>Features</button>
              <button onClick={() => handleNavigation('/documentation')}>Documentation</button>
            </div>
            <div className="footer-column">
              <h4>Company</h4>
              <button onClick={() => handleNavigation('/about')}>About</button>
              <button onClick={() => handleNavigation('/contact')}>Contact</button>
              <button onClick={() => handleNavigation('/careers')}>Careers</button>
            </div>
            <div className="footer-column">
              <h4>Resources</h4>
              <button onClick={() => handleNavigation('/blog')}>Blog</button>
              <button onClick={() => handleNavigation('/support')}>Support</button>
              <button onClick={() => handleNavigation('/api-docs')}>API Docs</button>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2025 Customer Support Ticket System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
