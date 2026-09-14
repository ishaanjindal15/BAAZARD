import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './Landing.module.css'

const problemSteps = ['PHOTO', 'CATEGORY', 'TITLE', 'DESCRIPTION', 'SPECIFICATIONS', 'KEYWORDS', 'MORE FIELDS', 'LISTED']
const solutionSteps = [
  ['01', 'UPLOAD', 'Start with a single product photo.'],
  ['02', 'UNDERSTAND', 'Vision AI reads the details that matter.'],
  ['03', 'GENERATE', 'Listing-ready copy and attributes appear.'],
  ['04', 'LIST', 'Review, refine, and publish with confidence.'],
]
const analysisRows = [
  ['PRODUCT TITLE', 'Minimalist Ceramic Coffee Mug'],
  ['CATEGORY', 'Kitchen / Drinkware / Mugs'],
  ['MATERIAL', 'Ceramic'],
  ['COLOR', 'Matte White'],
  ['DESCRIPTION', 'A refined everyday mug with a soft matte finish.'],
]

function Landing() {
  const [isLoading, setIsLoading] = useState(true)
  const [hasScrolled, setHasScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 1250)
    const onScroll = () => setHasScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    const revealItems = document.querySelectorAll<HTMLElement>(`[data-reveal]`)
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(styles.isVisible)
          observer.unobserve(entry.target)
        }
      }),
      { threshold: 0.14 },
    )
    revealItems.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <main className={styles.landing}>
      {isLoading && (
        <div className={styles.loader} aria-label="Loading Bazaard">
          <span className={styles.loaderMark}>BAAZARD</span>
          <span className={styles.loaderLine} />
        </div>
      )}

      <header className={`${styles.navbar} ${hasScrolled ? styles.navbarScrolled : ''}`}>
        <a className={styles.wordmark} href="#top" aria-label="BAAZARD home">BAAZARD</a>
        <nav className={styles.desktopNav} aria-label="Primary navigation">
          <a href="#product">PRODUCT</a>
          <a href="#how-it-works">HOW IT WORKS</a>
          <a href="#technology">TECHNOLOGY</a>
        </nav>
        <Link className={styles.navCta} to="/seller/dashboard">GET STARTED <span>→</span></Link>
        <button className={styles.menuButton} type="button" aria-label="Toggle navigation menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          <span /><span />
        </button>
      </header>

      <nav className={`${styles.mobileNav} ${menuOpen ? styles.mobileNavOpen : ''}`} aria-label="Mobile navigation">
        <a href="#product" onClick={closeMenu}>PRODUCT</a>
        <a href="#how-it-works" onClick={closeMenu}>HOW IT WORKS</a>
        <a href="#technology" onClick={closeMenu}>TECHNOLOGY</a>
        <Link to="/seller/dashboard" onClick={closeMenu}>GET STARTED <span>→</span></Link>
      </nav>

      <section className={styles.hero} id="top">
        <div className={styles.heroGrid} />
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>AI-POWERED PRODUCT LISTING <i /></p>
          <h1><span>TURN A PHOTO</span><span>INTO A LISTING.</span></h1>
          <p className={styles.heroCopy}>Upload a product image. Let AI understand it, describe it, and prepare the information you need to sell.</p>
          <div className={styles.heroActions}>
            <Link to="/seller/dashboard" className={styles.primaryButton}>TRY IT NOW <span>→</span></Link>
            <a href="#how-it-works" className={styles.textButton}>SEE HOW IT WORKS <span>↓</span></a>
          </div>
        </div>
        <div className={styles.heroVisual} aria-label="AI scanning a matte white ceramic coffee mug">
          <div className={styles.orbit} />
          <div className={styles.mug}><div className={styles.mugRim} /><div className={styles.mugHandle} /></div>
          <div className={styles.scanLine} />
          <div className={`${styles.heroData} ${styles.heroDataOne}`}><small>CATEGORY</small><strong>CERAMIC DRINKWARE</strong></div>
          <div className={`${styles.heroData} ${styles.heroDataTwo}`}><small>MATERIAL</small><strong>CERAMIC</strong></div>
          <div className={`${styles.heroData} ${styles.heroDataThree}`}><small>COLOR</small><strong>MATTE WHITE</strong></div>
          <div className={styles.visualLabel}><span /> IMAGE ANALYSIS / 98.4%</div>
        </div>
        <p className={styles.scrollCue}>SCROLL TO DISCOVER <span>↓</span></p>
      </section>

      <section className={styles.problem} id="product">
        <div className={styles.sectionIntro} data-reveal>
          <p className={styles.eyebrow}>THE OLD WAY</p>
          <h2>SELLING SHOULDN'T<br />START WITH A FORM.</h2>
          <p>Every product has a story. The work of translating it into fields, forms, and fragments should not be yours.</p>
        </div>
        <div className={styles.fieldFlow} data-reveal aria-label="Manual listing process">
          {problemSteps.map((step, index) => (
            <div className={styles.flowItem} style={{ '--step': index } as React.CSSProperties} key={step}>
              <span>{String(index + 1).padStart(2, '0')}</span><strong>{step}</strong>{index < problemSteps.length - 1 && <i>↓</i>}
            </div>
          ))}
        </div>
      </section>

      <section className={styles.solution}>
        <div className={styles.solutionHeading} data-reveal><p className={styles.eyebrow}>THE BAAZARD WAY</p><h2>ONE PHOTO.<br /><em>THE REST, AUTOMATED.</em></h2></div>
        <div className={styles.solutionLine} data-reveal>
          {solutionSteps.map(([number, title, copy]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}
        </div>
      </section>

      <section className={styles.demo} id="technology">
        <div className={styles.demoHeader} data-reveal><p className={styles.eyebrow}>THE TECHNOLOGY</p><h2>FROM IMAGE<br />TO INTELLIGENCE.</h2><p>One clear product image becomes a structured starting point for your next listing.</p></div>
        <div className={styles.analysis} data-reveal>
          <div className={styles.analysisImage}><span className={styles.analysisStatus}>VISION MODEL / ACTIVE</span><div className={styles.mug}><div className={styles.mugRim} /><div className={styles.mugHandle} /></div><div className={styles.scanLine} /><span className={styles.imageCaption}>SOURCE IMAGE / 01</span></div>
          <div className={styles.analysisArrow}>→</div>
          <div className={styles.analysisOutput}><div className={styles.outputHeader}><span>GENERATED INFORMATION</span><b>READY</b></div>{analysisRows.map(([label, value], index) => <div className={styles.outputRow} style={{ '--row': index } as React.CSSProperties} key={label}><small>{label}</small><p>{value}</p></div>)}<div className={styles.tags}><small>TAGS</small><span>coffee mug</span><span>ceramic mug</span><span>kitchen</span></div></div>
        </div>
        <Link to="/seller/dashboard" className={styles.primaryButton}>GENERATE YOUR LISTING <span>→</span></Link>
      </section>

      <section className={styles.benefits}>
        <article data-reveal><span>01</span><h2>LESS<br /><em>DATA ENTRY.</em></h2><p>Stop manually filling repetitive fields. Spend your time on the parts of selling that need your judgment.</p></article>
        <article data-reveal><span>02</span><h2>FEWER<br /><em>MISTAKES.</em></h2><p>Create complete, consistent information for every product, from the first upload onward.</p></article>
        <article data-reveal><span>03</span><h2>FASTER<br /><em>TO MARKET.</em></h2><p>Move from a product image to listing-ready information while the momentum is still there.</p></article>
      </section>

      <section className={styles.how} id="how-it-works">
        <div data-reveal><p className={styles.eyebrow}>HOW IT WORKS</p><h2>THE SIMPLEST PART<br />OF YOUR WORKFLOW.</h2></div>
        <ol data-reveal><li><span>01</span><div><h3>UPLOAD</h3><p>Upload a product image.</p></div></li><li><span>02</span><div><h3>AI ANALYZES</h3><p>AI identifies the product and generates relevant attributes.</p></div></li><li><span>03</span><div><h3>LIST</h3><p>Review the generated information and use it for your listing.</p></div></li></ol>
      </section>

      <section className={styles.finalCta}><p className={styles.eyebrow}>MAKE THE FIRST MOVE</p><h2>YOUR PRODUCT.<br />ONE PHOTO.<br /><em>DONE.</em></h2><p>Stop filling forms.<br />Start listing.</p><Link to="/seller/dashboard" className={styles.primaryButton}>GET STARTED <span>→</span></Link></section>

      <footer className={styles.footer}><a className={styles.wordmark} href="#top">BAAZARD</a><div><a href="#product">Product</a><a href="#how-it-works">How it works</a><a href="#technology">Technology</a></div><div><a href="#top">Privacy</a><a href="#top">Terms</a></div><span>© 2026 BAAZARD</span></footer>
    </main>
  )
}

export default Landing
