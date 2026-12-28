import { useEffect } from 'react'
import Contact from './components/Contact'
import HomeBands from './components/HomeBands'
import Motion from './components/Motion'
import ProjectPage from './components/ProjectPage'
import { PROJECTS } from './data'
import Link from './components/Link'
import { usePath } from './lib/router'

export default function App() {
  const path = usePath()
  const project = PROJECTS.find((p) => path === `/work/${p.slug}`)
  const home = path === '/'
  useEffect(() => {
    document.title = home ? 'Cal Thompson' : `${project?.title ?? 'Page not found'} | Cal Thompson`
  }, [home, project])
  return (
    <>
      {home ? <HomeBands /> : project ? <ProjectPage key={project.slug} project={project} /> : (
        <main className="page"><div className="wrap"><h1 tabIndex={-1}>There is no page here</h1><p className="lede"><Link href="/">Go to the home page</Link></p></div></main>
      )}
      <Contact />
      <Motion />
    </>
  )
}
