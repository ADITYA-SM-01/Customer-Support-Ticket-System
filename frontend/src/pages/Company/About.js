import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Target, Award, Heart } from 'lucide-react';
import './About.css';

const About = () => {
  const navigate = useNavigate();

  const values = [
    {
      icon: <Users size={40} />,
      title: 'Customer First',
      description: 'We put our customers at the heart of everything we do, building solutions that truly solve their problems.'
    },
    {
      icon: <Target size={40} />,
      title: 'Innovation',
      description: 'We constantly innovate and improve our platform to stay ahead of industry trends and customer needs.'
    },
    {
      icon: <Award size={40} />,
      title: 'Excellence',
      description: 'We strive for excellence in every aspect of our product, from code quality to customer support.'
    },
    {
      icon: <Heart size={40} />,
      title: 'Integrity',
      description: 'We operate with transparency and honesty, building trust with our customers and partners.'
    }
  ];

  const team = [
    {
      name: 'Sarah Johnson',
      role: 'CEO & Founder',
      bio: '15+ years in SaaS and customer support technology'
    },
    {
      name: 'Michael Chen',
      role: 'CTO',
      bio: 'Former lead engineer at major tech companies'
    },
    {
      name: 'Emily Davis',
      role: 'Head of Product',
      bio: 'Product management expert with passion for UX'
    },
    {
      name: 'David Wilson',
      role: 'VP of Engineering',
      bio: 'Full-stack developer and team leader'
    }
  ];

  return (
    <div className="about-page">
      <button onClick={() => navigate('/')} className="back-btn">
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="about-hero">
        <h1 className="about-title">About CSTS</h1>
        <p className="about-subtitle">
          Revolutionizing customer support, one ticket at a time
        </p>
      </div>

      <div className="about-content">
        <section className="about-section">
          <h2>Our Story</h2>
          <p>
            Founded in 2020, CSTS was born from a simple observation: customer support teams 
            were struggling with outdated, complex, and expensive ticketing systems. We believed 
            there had to be a better way.
          </p>
          <p>
            Our team of experienced developers and customer support professionals came together 
            to build a modern, intuitive, and powerful solution using the latest MERN stack 
            technologies. Today, CSTS serves hundreds of businesses worldwide, helping them 
            deliver exceptional customer experiences.
          </p>
        </section>

        <section className="about-section">
          <h2>Our Mission</h2>
          <div className="mission-box">
            <p>
              To empower businesses of all sizes with affordable, powerful, and easy-to-use 
              customer support tools that help them build stronger relationships with their customers 
              and scale their support operations efficiently.
            </p>
          </div>
        </section>

        <section className="about-section">
          <h2>Our Values</h2>
          <div className="values-grid">
            {values.map((value, index) => (
              <div key={index} className="value-card">
                <div className="value-icon">{value.icon}</div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="about-section">
          <h2>Our Team</h2>
          <p className="team-intro">
            Meet the passionate people behind CSTS who work every day to make customer support better.
          </p>
          <div className="team-grid">
            {team.map((member, index) => (
              <div key={index} className="team-card">
                <div className="team-avatar">{member.name.charAt(0)}</div>
                <h3>{member.name}</h3>
                <h4>{member.role}</h4>
                <p>{member.bio}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="about-section cta-section">
          <h2>Join Our Journey</h2>
          <p>We're always looking for talented individuals to join our team.</p>
          <div className="cta-buttons">
            <button onClick={() => navigate('/careers')} className="btn btn-primary">
              View Open Positions
            </button>
            <button onClick={() => navigate('/contact')} className="btn btn-outline">
              Get in Touch
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
