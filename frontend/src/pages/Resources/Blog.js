import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Video, FileText, Code } from 'lucide-react';
import './Blog.css';

const Blog = () => {
  const navigate = useNavigate();

  const posts = [
    {
      title: '10 Best Practices for Customer Support Teams',
      category: 'Best Practices',
      date: 'October 20, 2025',
      readTime: '5 min read',
      excerpt: 'Learn how to improve your customer support operations with these proven strategies and tips.',
      icon: <BookOpen size={24} />
    },
    {
      title: 'How Domain-Based Filtering Improves Multi-Tenancy',
      category: 'Technical',
      date: 'October 15, 2025',
      readTime: '8 min read',
      excerpt: 'A deep dive into how domain-based filtering ensures data isolation in multi-tenant applications.',
      icon: <Code size={24} />
    },
    {
      title: 'The Future of Customer Support Technology',
      category: 'Industry Trends',
      date: 'October 10, 2025',
      readTime: '6 min read',
      excerpt: 'Explore emerging trends and technologies shaping the future of customer support.',
      icon: <FileText size={24} />
    },
    {
      title: 'Building a MERN Stack Application: Our Journey',
      category: 'Development',
      date: 'October 5, 2025',
      readTime: '10 min read',
      excerpt: 'Learn about our experience building CSTS with MongoDB, Express, React, and Node.js.',
      icon: <Code size={24} />
    },
    {
      title: 'Video Tutorial: Getting Started with CSTS',
      category: 'Tutorial',
      date: 'September 28, 2025',
      readTime: '15 min watch',
      excerpt: 'A comprehensive video guide to setting up and using CSTS for your support team.',
      icon: <Video size={24} />
    },
    {
      title: 'How to Measure Customer Support Success',
      category: 'Analytics',
      date: 'September 20, 2025',
      readTime: '7 min read',
      excerpt: 'Key metrics and KPIs every support team should track to measure their performance.',
      icon: <BookOpen size={24} />
    }
  ];

  return (
    <div className="blog-page">
      <button onClick={() => navigate('/')} className="back-btn">
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="blog-hero">
        <h1 className="blog-title">Blog & Resources</h1>
        <p className="blog-subtitle">
          Insights, tutorials, and best practices for customer support
        </p>
      </div>

      <div className="blog-content">
        <div className="blog-grid">
          {posts.map((post, index) => (
            <article key={index} className="blog-card">
              <div className="blog-icon">{post.icon}</div>
              <div className="blog-category">{post.category}</div>
              <h3>{post.title}</h3>
              <p className="blog-excerpt">{post.excerpt}</p>
              <div className="blog-meta">
                <span>{post.date}</span>
                <span>•</span>
                <span>{post.readTime}</span>
              </div>
              <button className="btn btn-outline read-more-btn">
                Read More
              </button>
            </article>
          ))}
        </div>

        <div className="blog-cta">
          <h2>Stay Updated</h2>
          <p>Subscribe to our newsletter to get the latest articles and updates delivered to your inbox.</p>
          <div className="newsletter-form">
            <input type="email" placeholder="Enter your email" />
            <button className="btn btn-primary">Subscribe</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Blog;
