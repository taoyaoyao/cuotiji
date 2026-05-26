import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Camera from "@/pages/Camera";
import Mistakes from "@/pages/Mistakes";
import MistakeDetail from "@/pages/MistakeDetail";
import Review from "@/pages/Review";
import Exam from "@/pages/Exam";
import KnowledgeMap from "@/pages/KnowledgeMap";
import Profile from "@/pages/Profile";

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/camera" element={<Camera />} />
          <Route path="/mistakes" element={<Mistakes />} />
          <Route path="/mistakes/:id" element={<MistakeDetail />} />
          <Route path="/review" element={<Review />} />
          <Route path="/exam" element={<Exam />} />
          <Route path="/knowledge" element={<KnowledgeMap />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </Layout>
    </Router>
  );
}
