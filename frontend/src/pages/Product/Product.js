import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Zap, Shield, Users, BarChart, Globe } from 'lucide-react';
import './Product.css';

const Product = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Zap size={40} />,
      title: 'Lightning Fast',
      description: 'Quick ticket creation and resolution with real-time updates and notifications.'
    },
    {
      icon: <Shield size={40} />,
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security with role-based access control and data encryption.'
    },
    {
      icon: <Users size={40} />,
      title: 'Multi-Domain Support',
      description: 'Domain-based ticket filtering ensures agents only see relevant tickets.'
    },
    {
      icon: <BarChart size={40} />,
      title: 'Analytics & Insights',
      description: 'Comprehensive dashboards and reports to track team performance and metrics.'
    },
    {
      icon: <Globe size={40} />,
      title: 'Cloud-Based',
      description: 'Access your support system from anywhere, anytime, on any device.'
    },
    {
      icon: <CheckCircle size={40} />,
      title: 'Easy Integration',
      description: 'RESTful API for seamless integration with your existing tools and workflows.'
    }
  ];

  return (
    <div className="product-page">
      <button onClick={() => navigate('/')} className="back-btn">
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="product-hero">
        <h1 className="product-title">Our Product</h1>
        <p className="product-subtitle">
          A comprehensive customer support ticket system built for modern businesses
        </p>
      </div>

      <div className="product-content">
        <section className="product-section">
          <h2>What is CSTS?</h2>
          <p>
            Customer Support Ticket System (CSTS) is a powerful, full-stack MERN application designed 
            to streamline your customer support operations. Built with MongoDB, Express.js, React, and 
            Node.js, CSTS provides a robust platform for managing customer inquiries, tracking issues, 
            and delivering exceptional support experiences.
          </p>
        </section>

        <section className="product-section">
          <h2>Key Capabilities</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="product-section">
          <h2>How It Works</h2>
          <div className="workflow">
            <div className="workflow-step">
              <div className="step-number">1</div>
              <h3>Create Ticket</h3>
              <p>Customers submit tickets with detailed descriptions and priority levels</p>
            </div>
            <div className="workflow-step">
              <div className="step-number">2</div>
              <h3>Assign & Track</h3>
              <p>Agents from the same domain receive and manage tickets efficiently</p>
            </div>
            <div className="workflow-step">
              <div className="step-number">3</div>
              <h3>Resolve & Close</h3>
              <p>Track progress through status updates and close resolved tickets</p>
            </div>
            <div className="workflow-step">
              <div className="step-number">4</div>
              <h3>Analyze & Improve</h3>
              <p>Review analytics to optimize support processes and performance</p>
            </div>
          </div>
        </section>

        <section className="product-section cta-section">
          <h2>Ready to Get Started?</h2>
          <p>Join hundreds of businesses already using CSTS to deliver better customer support.</p>
          <div className="cta-buttons">
            <button onClick={() => navigate('/register')} className="btn btn-primary">
              Start Free Trial
            </button>
            <button onClick={() => navigate('/features')} className="btn btn-outline">
              Explore Features
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Product;
