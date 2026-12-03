import { Navigate, Route, Routes } from 'react-router'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import NewStoryPage from './pages/NewStoryPage'
import ProfilePage from './pages/ProfilePage'
import StartPage from './pages/StartPage'
import StoryPage from './pages/StoryPage'
import VisitPage from './pages/VisitPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<StartPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/stories/new" element={<NewStoryPage />} />
        <Route path="/stories/:storyId" element={<StoryPage />} />
        <Route path="/stories/:storyId/visit" element={<VisitPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
