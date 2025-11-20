import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, HelpCircle, MessageCircle, Mail, Phone } from 'lucide-react';
import './Support.css';

const Support = () => {
  const navigate = useNavigate();

  const supportOptions = [
    {
      icon: <HelpCircle size={40} />,
      title: 'Knowledge Base',
      description: 'Browse our comprehensive documentation and FAQs',
      action: () => navigate('/documentation')
    },
    {
      icon: <MessageCircle size={40} />,
      title: 'Live Chat',
      description: 'Chat with our support team in real-time',
      action: () => alert('Live chat coming soon!')
    },
    {
      icon: <Mail size={40} />,
      title: 'Email Support',
      description: 'Send us an email and we\'ll respond within 24 hours',
      action: () => navigate('/contact')
    },
    {
      icon: <Phone size={40} />,
      title: 'Phone Support',
      description: 'Call us for immediate assistance',
      action: () => navigate('/contact')
    }
  ];

  const faqs = [
    {
      question: 'How do I create a new ticket?',
      answer: 'After logging in, navigate to the "Create Ticket" page, fill in the required information including title, description, and priority, then click submit.'
    },
    {
      question: 'How does domain-based filtering work?',
      answer: 'Agents automatically see only tickets from customers with matching email domains. This ensures data isolation in multi-tenant environments.'
    },
    {
      question: 'Can I integrate CSTS with other tools?',
      answer: 'Yes! CSTS provides a RESTful API that allows integration with various third-party tools and services. Check our API documentation for details.'
    },
    {
      question: 'What are the system requirements?',
      answer: 'CSTS runs on modern web browsers (Chrome, Firefox, Safari, Edge). For deployment, you need Node.js 18+, MongoDB 7.0+, and 2GB RAM minimum.'
    },
    {
      question: 'Is my data secure?',
      answer: 'Yes! We use JWT authentication, bcrypt password encryption, and follow industry best practices for data security and privacy.'
    },
    {
      question: 'How do I upgrade my plan?',
      answer: 'Contact our sales team or visit the pricing page to upgrade your plan. Changes take effect immediately upon confirmation.'
    }
  ];

  return (
    <div className="support-page">
      <button onClick={() => navigate('/')} className="back-btn">
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="support-hero">
        <h1 className="support-title">Support Center</h1>
        <p className="support-subtitle">
          Get the help you need, when you need it
        </p>
      </div>

      <div className="support-content">
        <section className="support-options">
          <h2>How Can We Help?</h2>
          <div className="options-grid">
            {supportOptions.map((option, index) => (
              <div key={index} className="support-option-card" onClick={option.action}>
                <div className="option-icon">{option.icon}</div>
                <h3>{option.title}</h3>
                <p>{option.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="faq-section">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div key={index} className="faq-item">
                <h4>{faq.question}</h4>
                <p>{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="support-cta">
          <h2>Still Need Help?</h2>
          <p>Our support team is ready to assist you with any questions or issues.</p>
          <div className="cta-buttons">
            <button onClick={() => navigate('/contact')} className="btn btn-primary">
              Contact Support
            </button>
            <button onClick={() => navigate('/documentation')} className="btn btn-outline">
              View Documentation
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Support;
