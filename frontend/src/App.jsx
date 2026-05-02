// import React from 'react';
// import { DndProvider } from 'react-dnd';
// import { HTML5Backend } from 'react-dnd-html5-backend';
// import TemplateBuilder from './pages/TemplateBuilder';

// function App() {
//     return (
//         <DndProvider backend={HTML5Backend}>
//             <TemplateBuilder />
//         </DndProvider>
//     );
// }

// export default App;



import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import LandingPage from './pages/LandingPage.jsx';
import TemplatesGallery from './pages/TemplateGallery.jsx';
import TemplateBuilder from './pages/TemplateBuilder.jsx';
import ResumePreview from './pages/ResumePreview.jsx';

function App() {
  return (
    <DndProvider backend={HTML5Backend}>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/templates" element={<TemplatesGallery />} />
          {/* <Route path="/builder/:mode" element={<TemplateBuilder />} /> */}
          <Route path="/builder" element={<TemplateBuilder />} />
          <Route path="/resume-preview" element={<ResumePreview />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </DndProvider>
  );
}

export default App;