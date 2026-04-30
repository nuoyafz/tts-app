import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const banners = [
  {
    id: 1,
    src: '/image/01.png',
    title: 'MiMo 语音合成',
    subtitle: '情感化AI语音合成，让声音更有温度'
  },
  {
    id: 2,
    src: '/image/02.png',
    title: 'AI 赋能语音',
    subtitle: '智能优化文本，精准表达情感'
  }
]

export function ImageCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)

  const paginate = useCallback((newDirection: number) => {
    setDirection(newDirection)
    setCurrentIndex((prev) => {
      if (newDirection === 1) {
        return prev === banners.length - 1 ? 0 : prev + 1
      }
      return prev === 0 ? banners.length - 1 : prev - 1
    })
  }, [])

  // Auto-play 轮播
  useEffect(() => {
    const timer = setInterval(() => {
      paginate(1)
    }, 5000)
    return () => clearInterval(timer)
  }, [paginate])

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0
    })
  }

  return (
    <div className="carousel-container">
      <div className="carousel-wrapper">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: 'spring', stiffness: 300, damping: 30 },
              opacity: { duration: 0.3 }
            }}
            className="carousel-slide"
          >
            <img
              src={banners[currentIndex].src}
              alt={banners[currentIndex].title}
              className="carousel-image"
            />
            <div className="carousel-overlay">
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="carousel-title"
              >
                {banners[currentIndex].title}
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="carousel-subtitle"
              >
                {banners[currentIndex].subtitle}
              </motion.p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation arrows */}
        <button
          className="carousel-nav carousel-nav-prev"
          onClick={() => paginate(-1)}
        >
          <ChevronLeft size={24} />
        </button>
        <button
          className="carousel-nav carousel-nav-next"
          onClick={() => paginate(1)}
        >
          <ChevronRight size={24} />
        </button>

        {/* Dots indicator */}
        <div className="carousel-dots">
          {banners.map((banner, index) => (
            <button
              key={banner.id}
              className={`carousel-dot ${index === currentIndex ? 'active' : ''}`}
              onClick={() => {
                setDirection(index > currentIndex ? 1 : -1)
                setCurrentIndex(index)
              }}
              title={`切换到: ${banner.title}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
