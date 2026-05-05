import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import JsonFormatterPage from './pages/JsonFormatterPage'
import Base64Page from './pages/Base64Page'
import UrlEncoderPage from './pages/UrlEncoderPage'
import HashGeneratorPage from './pages/HashGeneratorPage'
import UuidGeneratorPage from './pages/UuidGeneratorPage'
import PasswordGeneratorPage from './pages/PasswordGeneratorPage'
import TimestampPage from './pages/TimestampPage'
import JwtDecoderPage from './pages/JwtDecoderPage'
import RegexTesterPage from './pages/RegexTesterPage'
import LoremPage from './pages/LoremPage'

// Saytning routing'i. Yangi tool qo'shilganda shu yerga route qo'shiladi.
function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tools/json-formatter" element={<JsonFormatterPage />} />
          <Route path="/tools/base64" element={<Base64Page />} />
          <Route path="/tools/url-encoder" element={<UrlEncoderPage />} />
          <Route path="/tools/hash-generator" element={<HashGeneratorPage />} />
          <Route path="/tools/uuid-generator" element={<UuidGeneratorPage />} />
          <Route path="/tools/password-generator" element={<PasswordGeneratorPage />} />
          <Route path="/tools/timestamp" element={<TimestampPage />} />
          <Route path="/tools/jwt-decoder" element={<JwtDecoderPage />} />
          <Route path="/tools/regex-tester" element={<RegexTesterPage />} />
          <Route path="/tools/lorem-ipsum" element={<LoremPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

export default App
