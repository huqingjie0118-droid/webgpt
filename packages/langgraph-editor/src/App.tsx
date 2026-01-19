import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/es/locale/zh_CN';
import GraphListPage from './pages/GraphListPage';
import GraphEditorPage from './pages/GraphEditorPage';
import ExecutionPage from './pages/ExecutionPage';
import './App.css';

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/graphs" replace />} />
          <Route path="/graphs" element={<GraphListPage />} />
          <Route path="/graphs/create" element={<GraphEditorPage mode="create" />} />
          <Route path="/graphs/:graphId/edit" element={<GraphEditorPage mode="edit" />} />
          <Route path="/graphs/:graphId/execute" element={<ExecutionPage />} />
        </Routes>
      </Router>
    </ConfigProvider>
  );
}

export default App;
