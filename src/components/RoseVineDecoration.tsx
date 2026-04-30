import { motion } from 'framer-motion'

export function RoseVineDecoration() {
  return (
    <>
      {/* 左侧极简藤蔓装饰 */}
      <div className="vine-decoration-left">
        <svg
          viewBox="0 0 120 1000"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="vine-svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            {/* 柔和的藤蔓渐变 */}
            <linearGradient id="vineGradL" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#065f46" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.15" />
            </linearGradient>
            
            {/* 玫瑰渐变 - 更柔和的粉色 */}
            <radialGradient id="roseGradL" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fce7f3" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#fbcfe8" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#f9a8d4" stopOpacity="0.4" />
            </radialGradient>
            
            {/* 叶子渐变 */}
            <linearGradient id="leafGradL" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#047857" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          
          {/* 主藤蔓 - 更简洁的曲线 */}
          <motion.path
            d="M100 0 C90 80, 110 160, 95 240 C80 320, 105 400, 90 480 C75 560, 100 640, 85 720 C70 800, 95 880, 80 960 C70 1000, 85 1000, 90 1000"
            stroke="url(#vineGradL)"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2.5, ease: "easeInOut" }}
          />
          
          {/* 简洁的玫瑰花朵 - 位置分布更均匀 */}
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6, type: "spring", stiffness: 200 }}
          >
            <circle cx="95" cy="160" r="12" fill="url(#roseGradL)" />
            <circle cx="95" cy="160" r="8" fill="#fce7f3" opacity="0.6" />
          </motion.g>
          
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.0, type: "spring", stiffness: 200 }}
          >
            <circle cx="90" cy="400" r="14" fill="url(#roseGradL)" />
            <circle cx="90" cy="400" r="9" fill="#fce7f3" opacity="0.6" />
          </motion.g>
          
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.4, type: "spring", stiffness: 200 }}
          >
            <circle cx="85" cy="640" r="11" fill="url(#roseGradL)" />
            <circle cx="85" cy="640" r="7" fill="#fce7f3" opacity="0.6" />
          </motion.g>
          
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.8, type: "spring", stiffness: 200 }}
          >
            <circle cx="80" cy="880" r="13" fill="url(#roseGradL)" />
            <circle cx="80" cy="880" r="8" fill="#fce7f3" opacity="0.6" />
          </motion.g>
          
          {/* 简约的叶子 */}
          <motion.ellipse
            cx="100" cy="100" rx="8" ry="4"
            fill="url(#leafGradL)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            transform="rotate(-30 100 100)"
          />
          
          <motion.ellipse
            cx="95" cy="300" rx="9" ry="4.5"
            fill="url(#leafGradL)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.8 }}
            transform="rotate(-25 95 300)"
          />
          
          <motion.ellipse
            cx="90" cy="540" rx="8" ry="4"
            fill="url(#leafGradL)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 1.2 }}
            transform="rotate(-35 90 540)"
          />
          
          <motion.ellipse
            cx="85" cy="780" rx="9" ry="4.5"
            fill="url(#leafGradL)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 1.6 }}
            transform="rotate(-20 85 780)"
          />
        </svg>
      </div>
      
      {/* 右侧极简藤蔓装饰 - 镜像 */}
      <div className="vine-decoration-right">
        <svg
          viewBox="0 0 120 1000"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="vine-svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="vineGradR" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#065f46" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.15" />
            </linearGradient>
            
            <radialGradient id="roseGradR" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fce7f3" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#fbcfe8" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#f9a8d4" stopOpacity="0.4" />
            </radialGradient>
            
            <linearGradient id="leafGradR" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#047857" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          
          {/* 主藤蔓 */}
          <motion.path
            d="M20 0 C30 80, 10 160, 25 240 C40 320, 15 400, 30 480 C45 560, 20 640, 35 720 C50 800, 25 880, 40 960 C50 1000, 35 1000, 30 1000"
            stroke="url(#vineGradR)"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2.5, ease: "easeInOut" }}
          />
          
          {/* 玫瑰花朵 */}
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6, type: "spring", stiffness: 200 }}
          >
            <circle cx="25" cy="160" r="12" fill="url(#roseGradR)" />
            <circle cx="25" cy="160" r="8" fill="#fce7f3" opacity="0.6" />
          </motion.g>
          
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.0, type: "spring", stiffness: 200 }}
          >
            <circle cx="30" cy="400" r="14" fill="url(#roseGradR)" />
            <circle cx="30" cy="400" r="9" fill="#fce7f3" opacity="0.6" />
          </motion.g>
          
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.4, type: "spring", stiffness: 200 }}
          >
            <circle cx="35" cy="640" r="11" fill="url(#roseGradR)" />
            <circle cx="35" cy="640" r="7" fill="#fce7f3" opacity="0.6" />
          </motion.g>
          
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.8, type: "spring", stiffness: 200 }}
          >
            <circle cx="40" cy="880" r="13" fill="url(#roseGradR)" />
            <circle cx="40" cy="880" r="8" fill="#fce7f3" opacity="0.6" />
          </motion.g>
          
          {/* 叶子 */}
          <motion.ellipse
            cx="20" cy="100" rx="8" ry="4"
            fill="url(#leafGradR)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            transform="rotate(30 20 100)"
          />
          
          <motion.ellipse
            cx="25" cy="300" rx="9" ry="4.5"
            fill="url(#leafGradR)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.8 }}
            transform="rotate(25 25 300)"
          />
          
          <motion.ellipse
            cx="30" cy="540" rx="8" ry="4"
            fill="url(#leafGradR)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 1.2 }}
            transform="rotate(35 30 540)"
          />
          
          <motion.ellipse
            cx="35" cy="780" rx="9" ry="4.5"
            fill="url(#leafGradR)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 1.6 }}
            transform="rotate(20 35 780)"
          />
        </svg>
      </div>
    </>
  )
}
