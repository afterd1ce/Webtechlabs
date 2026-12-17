import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import NotFound from './components/NotFound';
import IdeasListPage from './features/ideas/IdeasListPage';
import IdeaDetailPage from './features/ideas/IdeaDetailPage';
import IdeaFormPage from './features/ideas/IdeaFormPage';
import LoginPage from './features/auth/LoginPage';
import ProtectedRoute from './features/auth/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route path="login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route index element={<IdeasListPage />} />
          <Route path="ideas/:id" element={<IdeaDetailPage />} />
          <Route path="ideas/new" element={<IdeaFormPage />} />
          <Route path="ideas/:id/edit" element={<IdeaFormPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}