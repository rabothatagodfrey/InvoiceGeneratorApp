import React from "react";
import logo from "./logo.webp";
import "./Brand.css";

// The logo beside the app's name.
const Brand = () => (
  <span className="brand">
    <img src={logo} alt="" width="34" height="34" />
    <span className="brand-name">
      Lito <span className="brand-rest">For Business</span>
    </span>
  </span>
);

export default Brand;
