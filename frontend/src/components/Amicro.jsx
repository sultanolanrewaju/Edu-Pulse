import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'framer-motion'

// Motion pieces adapted from amicro.dev (MIT, github.com/Subhan-code/Amicro--Micro-transitions-):
// WordReveal, ScrollReveal, CardHover and MagneticButton, rewritten without Tailwind
// and tuned to the interface guide (12px rise, 4px blur, ease-out, reduced motion respected).


// WordReveal: a heading that enters word by word. `parts` lets some words carry emphasis.
export function WordReveal({ parts, as = 'h1', className = '', stagger = 0.1 }) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  const words = parts.flatMap((p, pi) =>
    String(p.text).split(/\s+/).filter(Boolean).map((w, wi) => ({ w, em: p.em, key: `${pi}-${wi}` })),
  )
  if (reduce) {
    const Plain = as
    return <Plain className={className}>{parts.map((p, i) => (p.em ? <em key={i}>{p.text}</em> : <span key={i}>{p.text}</span>))}</Plain>
  }
  return (
    <Tag className={className} initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: stagger } } }} aria-label={parts.map((p) => p.text).join('')}>
      {words.map(({ w, em, key }, i) => {
        const Inner = em ? 'em' : 'span'
        return (
          <motion.span
            key={key}
            aria-hidden="true"
            style={{ display: 'inline-block' }}
            variants={{
              hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
              visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.3, ease: 'easeOut' } },
            }}
          >
            <Inner>{w}</Inner>{i < words.length - 1 && !/^[.,!?;:]$/.test(words[i + 1].w) ? ' ' : ''}
          </motion.span>
        )
      })}
    </Tag>
  )
}

// ScrollReveal: fades a block up once when it scrolls into view.
export function Reveal({ as = 'div', delay = 0, y = 12, children, ...rest }) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  if (reduce) return <Tag {...rest}>{children}</Tag>
  return (
    <Tag
      initial={{ opacity: 0, y, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.3, ease: 'easeOut', delay }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

// CardHover: one highlight that glides between sibling cards on hover.
export function HoverGroup({ items, className = '', id = 'hover-bg' }) {
  const [hovered, setHovered] = useState(null)
  return (
    <div className={className} onMouseLeave={() => setHovered(null)}>
      {items.map((render, i) => (
        <div key={i} className="hover-cell" onMouseEnter={() => setHovered(i)} onFocus={() => setHovered(i)}>
          <AnimatePresence>
            {hovered === i && (
              <motion.span
                className="hover-bg"
                layoutId={id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.15 } }}
                exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.1 } }}
                transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
              />
            )}
          </AnimatePresence>
          {render}
        </div>
      ))}
    </div>
  )
}

// MagneticButton: the wrapped control drifts slightly toward the cursor.
export function Magnetic({ children, range = 70, strength = 0.25 }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 150, damping: 15, mass: 0.6 })
  const y = useSpring(0, { stiffness: 150, damping: 15, mass: 0.6 })
  if (reduce) return children
  const move = (e) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    if (Math.hypot(dx, dy) < range) { x.set(dx * strength); y.set(dy * strength) } else { x.set(0); y.set(0) }
  }
  const reset = () => { x.set(0); y.set(0) }
  return (
    <motion.span ref={ref} style={{ x, y, display: 'inline-flex' }} onMouseMove={move} onMouseLeave={reset}>
      {children}
    </motion.span>
  )
}
