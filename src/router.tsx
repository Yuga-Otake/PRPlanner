import { HashRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { Home } from './pages/Home'
import { QuizSetup } from './pages/QuizSetup'
import { Quiz } from './pages/Quiz'
import { Results } from './pages/Results'
import { WrittenPractice } from './pages/WrittenPractice'
import { CaseStudy } from './pages/CaseStudy'
import { Study } from './pages/Study'
import { History } from './pages/History'

export function Router() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/quiz/setup" element={<QuizSetup />} />
          <Route path="/quiz/session" element={<Quiz />} />
          <Route path="/quiz/results/:sessionId" element={<Results />} />
          <Route path="/written/second" element={<WrittenPractice />} />
          <Route path="/written/third" element={<CaseStudy />} />
          <Route path="/study" element={<Study />} />
          <Route path="/history" element={<History />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
