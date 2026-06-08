import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../styles/Menu.css";

const Menu = () => {
  const [isCompact, setIsCompact] = useState(window.innerWidth < 900);

  const [isMiddle, setisMiddle] = useState(window.innerWidth < 1100);

  useEffect(() => {
    const handleResize = () => {
      setIsCompact(window.innerWidth < 900);
      setisMiddle(window.innerWidth < 1100);
    };

    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <ul>
      {!isCompact && (
          <>
            <li>
              <Link to="/">
                {isMiddle ? <span><i className="fa-solid fa-house" /></span> : "Home"}
              </Link>
            </li>
            <li><Link to="/projects">Projects</Link></li>
            <li><Link to="/showreels">Reels</Link></li>
            <li><Link to="/amv">AMV</Link></li>
            <li><Link to="/about">About</Link></li>
            <li>
              <Link to="/contact">
                {isMiddle ? <span><i className="fa-solid fa-envelope" /></span> : "Hire me"}
              </Link>
            </li>
          </>
      )}
    </ul>
  );
};

export default Menu;
