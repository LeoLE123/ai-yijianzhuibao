import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/useStore'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import LinkParse from './pages/LinkParse'
import ScriptEdit from './pages/ScriptEdit'
import VoiceSelect from './pages/VoiceSelect'
import VideoPreview from './pages/VideoPreview'
import History from './pages/History'
import Admin from './pages/Admin'
import Settings from './pages/Settings'

// 受保护的路由组件
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  return <>{children}</>
}

// 管理员路由
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin } = useAuthStore()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  if (!isAdmin) {
    return <Navigate to="/" replace />
  }
  
  return <>{children}</>
}

function App() {
  return (
    <Routes>
      {/* 登录页 - 不需要 Layout */}
      <Route path="/login" element={<Login />} />
      
      {/* 使用 Layout 的路由 */}
      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="parse" element={<LinkParse />} />
        <Route path="script" element={<ScriptEdit />} />
        <Route path="voice" element={<VoiceSelect />} />
        <Route path="preview" element={<VideoPreview />} />
        <Route path="history" element={<History />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      
      {/* 管理后台 - 独立布局 */}
      <Route path="/admin" element={
        <AdminRoute>
          <Admin />
        </AdminRoute>
      } />
      
      {/* 404 重定向 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
