import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Code2,
  Layers3,
  Rocket,
  ShieldCheck,
  Zap,
} from "lucide-react";
import "./App.css";

const features = [
  {
    icon: Rocket,
    title: "Fast Deployment",
    text: "Build, ship and scale your applications with a streamlined deployment workflow.",
  },
  {
    icon: ShieldCheck,
    title: "Production Ready",
    text: "Designed with reliability, security and modern cloud infrastructure in mind.",
  },
  {
    icon: Zap,
    title: "High Performance",
    text: "Optimized architecture delivers a fast and smooth experience for every visitor.",
  },
];

const technologies = [
  { icon: Code2, name: "React" },
  { icon: Layers3, name: "Docker" },
  { icon: Cloud, name: "Cloud" },
];

function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          <span className="logo-mark">N</span>
          <span>NovaStack</span>
        </div>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#technology">Technology</a>
          <a href="#contact">Contact</a>
        </div>

        <a className="nav-button" href="#contact">
          Get Started
        </a>
      </nav>

      <main>
        <section className="hero">
          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="badge">
              <span className="badge-dot" />
              Modern Cloud Platform
            </div>

            <h1>
              Build faster.
              <br />
              <span>Deploy smarter.</span>
            </h1>

            <p>
              A modern platform for building, deploying and scaling
              production-ready applications with confidence.
            </p>

            <div className="hero-actions">
              <a className="primary-button" href="#features">
                Explore Platform
                <ArrowRight size={18} />
              </a>

              <a className="secondary-button" href="#technology">
                Learn More
              </a>
            </div>

            <div className="trust-row">
              <CheckCircle2 size={18} />
              <span>Built for modern development teams</span>
            </div>
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <div className="glow" />

            <div className="dashboard-card">
              <div className="card-header">
                <div className="window-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="status">● LIVE</span>
              </div>

              <div className="dashboard-content">
                <div className="metric">
                  <span>Deployment</span>
                  <strong>98.7%</strong>
                </div>

                <div className="progress">
                  <div />
                </div>

                <div className="chart">
                  <div className="bar bar-1" />
                  <div className="bar bar-2" />
                  <div className="bar bar-3" />
                  <div className="bar bar-4" />
                  <div className="bar bar-5" />
                  <div className="bar bar-6" />
                  <div className="bar bar-7" />
                </div>
              </div>
            </div>

            <motion.div
              className="floating-card card-one"
              animate={{ y: [0, -12, 0] }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Rocket size={20} />
              <div>
                <strong>Deploy</strong>
                <small>Production</small>
              </div>
            </motion.div>

            <motion.div
              className="floating-card card-two"
              animate={{ y: [0, 10, 0] }}
              transition={{
                duration: 3.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <ShieldCheck size={20} />
              <div>
                <strong>Secure</strong>
                <small>Protected</small>
              </div>
            </motion.div>
          </motion.div>
        </section>

        <section className="features" id="features">
          <div className="section-heading">
            <span>WHY NOVASTACK</span>
            <h2>Everything you need to ship with confidence.</h2>
          </div>

          <div className="feature-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  className="feature-card"
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                >
                  <div className="feature-icon">
                    <Icon size={24} />
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section className="technology" id="technology">
          <div>
            <span className="section-label">MODERN STACK</span>
            <h2>Built with technologies developers trust.</h2>
            <p>
              A clean architecture that combines modern frontend development,
              containerization and cloud-ready infrastructure.
            </p>
          </div>

          <div className="tech-grid">
            {technologies.map((tech) => {
              const Icon = tech.icon;

              return (
                <div className="tech-card" key={tech.name}>
                  <Icon size={30} />
                  <span>{tech.name}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="cta" id="contact">
          <div>
            <span className="section-label">READY TO BUILD?</span>
            <h2>Turn your next idea into a production-ready experience.</h2>
          </div>

          <a className="primary-button" href="mailto:hello@example.com">
            Start Building
            <ArrowRight size={18} />
          </a>
        </section>
      </main>

      <footer>
        <div className="logo">
          <span className="logo-mark">N</span>
          <span>NovaStack</span>
        </div>

        <p>© 2026 NovaStack. Built for the modern web.</p>
      </footer>
    </div>
  );
}

export default App;