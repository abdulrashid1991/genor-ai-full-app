import "./pageloader.css";
const PageLoader = ({ text = "Loading..." }) => (
  <div className="page-loader">
    <div className="spinner" />
    <div className="loading-text">{text}</div>
  </div>
);

export default PageLoader;
