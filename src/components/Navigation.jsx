import React from 'react';

const Navigation = () => {
  return (
    <nav>
      <div className="nav-links">
        <a href="#">Overview</a>
        <a href="#">Solutions</a>
        <a href="#">Resources</a>
      </div>
      <div className="logo">
        <a href="#">
          <img src="https://www.gologo.com.cn/statics/assets-web/images/gologo.svg" alt="Logo" />
          Byewind
        </a>
      </div>
      <div className="nav-buttons">
        <div className="btn primary">
          <a href="#">Live Demo</a>
        </div>
        <div className="btn secondary">
          <a href="#">Get Started</a>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
