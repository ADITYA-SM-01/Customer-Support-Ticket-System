import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Briefcase, MapPin, Clock, DollarSign } from 'lucide-react';
import './Careers.css';

const Careers = () => {
  const navigate = useNavigate();

  const openings = [
    {
      title: 'Senior Full Stack Developer',
      department: 'Engineering',
      location: 'San Francisco, CA / Remote',
      type: 'Full-time',
      salary: '$120k - $180k',
      description: 'We are looking for an experienced full-stack developer with expertise in MERN stack to join our engineering team.'
    },
    {
      title: 'Product Manager',
      department: 'Product',
      location: 'San Francisco, CA',
      type: 'Full-time',
      salary: '$130k - $160k',
      description: 'Lead product strategy and roadmap for our customer support platform, working closely with engineering and design teams.'
    },
    {
      title: 'Customer Success Manager',
      department: 'Customer Success',
      location: 'Remote',
      type: 'Full-time',
      salary: '$70k - $90k',
      description: 'Help our customers succeed by providing excellent support, training, and building strong relationships.'
    },
    {
      title: 'DevOps Engineer',
      department: 'Engineering',
      location: 'San Francisco, CA / Remote',
      type: 'Full-time',
      salary: '$110k - $150k',
      description: 'Manage our cloud infrastructure, CI/CD pipelines, and ensure high availability of our services.'
    },
    {
      title: 'UX/UI Designer',
      department: 'Design',
      location: 'San Francisco, CA',
      type: 'Full-time',
      salary: '$90k - $130k',
      description: 'Design beautiful and intuitive user experiences for our customer support platform.'
    },
    {
      title: 'Marketing Manager',
      department: 'Marketing',
      location: 'Remote',
      type: 'Full-time',
      salary: '$80k - $110k',
      description: 'Develop and execute marketing strategies to grow our brand and customer base.'
    }
  ];

  const benefits = [
    'Competitive salary and equity',
    'Health, dental, and vision insurance',
    '401(k) with company match',
    'Unlimited PTO',
    'Remote work options',
    'Professional development budget',
    'Latest tech equipment',
    'Team retreats and events'
  ];

  return (
    <div className="careers-page">
      <button onClick={() => navigate('/')} className="back-btn">
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="careers-hero">
        <h1 className="careers-title">Join Our Team</h1>
        <p className="careers-subtitle">
          Help us build the future of customer support
        </p>
      </div>

      <div className="careers-content">
        <section className="careers-intro">
          <h2>Why Work at CSTS?</h2>
          <p>
            At CSTS, we're building more than just software – we're creating a better way for 
            businesses to connect with their customers. Our team is passionate, collaborative, and 
            committed to making a real impact. We offer competitive compensation, great benefits, 
            and the opportunity to work on challenging problems with cutting-edge technologies.
          </p>
        </section>

        <section className="benefits-section">
          <h2>Benefits & Perks</h2>
          <div className="benefits-grid">
            {benefits.map((benefit, index) => (
              <div key={index} className="benefit-item">
                <span className="benefit-check">✓</span>
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="openings-section">
          <h2>Open Positions</h2>
          <p className="openings-count">{openings.length} positions available</p>
          
          <div className="openings-list">
            {openings.map((job, index) => (
              <div key={index} className="job-card">
                <div className="job-header">
                  <h3>{job.title}</h3>
                  <span className="job-department">{job.department}</span>
                </div>
                
                <p className="job-description">{job.description}</p>
                
                <div className="job-details">
                  <div className="job-detail">
                    <MapPin size={16} />
                    <span>{job.location}</span>
                  </div>
                  <div className="job-detail">
                    <Clock size={16} />
                    <span>{job.type}</span>
                  </div>
                  <div className="job-detail">
                    <DollarSign size={16} />
                    <span>{job.salary}</span>
                  </div>
                </div>
                
                <button onClick={() => navigate('/contact')} className="btn btn-primary apply-btn">
                  <Briefcase size={18} />
                  Apply Now
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="careers-cta">
          <h2>Don't See the Right Role?</h2>
          <p>We're always looking for talented people. Send us your resume and we'll keep you in mind for future opportunities.</p>
          <button onClick={() => navigate('/contact')} className="btn btn-primary">
            Send Us Your Resume
          </button>
        </section>
      </div>
    </div>
  );
};

export default Careers;
