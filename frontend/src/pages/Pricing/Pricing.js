import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import './Pricing.css';

const Pricing = () => {
  const navigate = useNavigate();

  const plans = [
    {
      name: 'Starter',
      price: '$29',
      period: '/month',
      description: 'Perfect for small teams getting started',
      features: [
        { text: 'Up to 5 agents', included: true },
        { text: '100 tickets/month', included: true },
        { text: 'Basic analytics', included: true },
        { text: 'Email support', included: true },
        { text: 'Domain filtering', included: true },
        { text: 'Advanced analytics', included: false },
        { text: 'Custom integrations', included: false },
        { text: 'Priority support', included: false }
      ],
      highlighted: false
    },
    {
      name: 'Professional',
      price: '$79',
      period: '/month',
      description: 'For growing teams with more needs',
      features: [
        { text: 'Up to 20 agents', included: true },
        { text: '1,000 tickets/month', included: true },
        { text: 'Advanced analytics', included: true },
        { text: 'Email & chat support', included: true },
        { text: 'Domain filtering', included: true },
        { text: 'Custom integrations', included: true },
        { text: 'API access', included: true },
        { text: 'Priority support', included: false }
      ],
      highlighted: true
    },
    {
      name: 'Enterprise',
      price: '$199',
      period: '/month',
      description: 'For large organizations with complex needs',
      features: [
        { text: 'Unlimited agents', included: true },
        { text: 'Unlimited tickets', included: true },
        { text: 'Advanced analytics', included: true },
        { text: '24/7 priority support', included: true },
        { text: 'Domain filtering', included: true },
        { text: 'Custom integrations', included: true },
        { text: 'API access', included: true },
        { text: 'Dedicated account manager', included: true }
      ],
      highlighted: false
    }
  ];

  return (
    <div className="pricing-page">
      <button onClick={() => navigate('/')} className="back-btn">
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="pricing-hero">
        <h1 className="pricing-title">Simple, Transparent Pricing</h1>
        <p className="pricing-subtitle">
          Choose the plan that's right for your team. No hidden fees.
        </p>
      </div>

      <div className="pricing-content">
        <div className="pricing-grid">
          {plans.map((plan, index) => (
            <div key={index} className={`pricing-card ${plan.highlighted ? 'highlighted' : ''}`}>
              {plan.highlighted && <div className="popular-badge">Most Popular</div>}
              <div className="plan-header">
                <h3>{plan.name}</h3>
                <div className="plan-price">
                  <span className="price">{plan.price}</span>
                  <span className="period">{plan.period}</span>
                </div>
                <p className="plan-description">{plan.description}</p>
              </div>
              <ul className="features-list">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className={feature.included ? 'included' : 'not-included'}>
                    {feature.included ? (
                      <Check size={20} className="check-icon" />
                    ) : (
                      <X size={20} className="x-icon" />
                    )}
                    <span>{feature.text}</span>
                  </li>
                ))}
              </ul>
              <button 
                onClick={() => navigate('/register')}
                className={`btn ${plan.highlighted ? 'btn-primary' : 'btn-outline'}`}
              >
                Get Started
              </button>
            </div>
          ))}
        </div>

        <div className="pricing-faq">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h4>Can I change plans later?</h4>
              <p>Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.</p>
            </div>
            <div className="faq-item">
              <h4>Is there a free trial?</h4>
              <p>Yes! All plans come with a 14-day free trial. No credit card required.</p>
            </div>
            <div className="faq-item">
              <h4>What payment methods do you accept?</h4>
              <p>We accept all major credit cards, PayPal, and bank transfers for enterprise plans.</p>
            </div>
            <div className="faq-item">
              <h4>Can I cancel anytime?</h4>
              <p>Absolutely. You can cancel your subscription at any time with no cancellation fees.</p>
            </div>
          </div>
        </div>

        <div className="pricing-cta">
          <h2>Need a Custom Plan?</h2>
          <p>Contact us for custom pricing tailored to your specific needs.</p>
          <button onClick={() => navigate('/contact')} className="btn btn-primary">
            Contact Sales
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
